import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import ServiceRequest from "../models/ServiceRequest.js";
import Contact from "../models/Contact.js";
import Payment from "../models/Payment.js";
import fs from "fs";
import path from "path";

// GET /api/admin/stats
export const getStats = async (req, res) => {
  try {
    const [users, courses, enrollments, services, contacts, payments] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      ServiceRequest.countDocuments(),
      Contact.countDocuments(),
      Payment.find({ status: "completed" }).select("amount"),
    ]);
    const revenue = payments.reduce((sum, p) => sum + p.amount, 0);
    res.json({ users, courses, enrollments, services, contacts, revenue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/users
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 }).lean();
    
    const usersWithEnrollments = await Promise.all(
      users.map(async (u) => {
        const enrollments = await Enrollment.find({ userId: u._id })
          .populate("courseId", "title")
          .lean();
        
        return {
          ...u,
          enrollments: enrollments.filter(e => e.courseId).map(e => ({
            courseId: e.courseId._id,
            title: e.courseId.title,
            progress: e.progress,
          })),
        };
      })
    );
    
    res.json(usersWithEnrollments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/users/:id/role
export const changeRole = async (req, res) => {
  try {
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: "You cannot change your own role" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.role = user.role === "admin" ? "user" : "admin";
    await user.save();

    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/users/:id/status
export const toggleUserStatus = async (req, res) => {
  try {
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: "You cannot suspend your own account" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.status = user.status === "suspended" ? "active" : "suspended";
    await user.save();

    res.json({ _id: user._id, name: user.name, email: user.email, status: user.status });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    if (String(req.user._id) === req.params.id) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await Promise.all([
      Enrollment.deleteMany({ userId: user._id }),
      ServiceRequest.deleteMany({ userId: user._id }),
      user.deleteOne(),
    ]);

    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/courses (all courses, including unpublished)
export const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/activity
export const getActivity = async (req, res) => {
  try {
    const [users, courses, services, contacts] = await Promise.all([
      User.find().select("name email role createdAt").sort({ createdAt: -1 }).limit(5),
      Course.find().select("title isPublished createdAt").sort({ createdAt: -1 }).limit(5),
      ServiceRequest.find().populate("userId", "name email").sort({ createdAt: -1 }).limit(5),
      Contact.find().sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({ users, courses, services, contacts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/enrollments
export const getEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find()
      .populate("userId", "name email")
      .populate("courseId", "title")
      .sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/admin/upload
export const uploadFile = async (req, res) => {
  try {
    const { file, fileName } = req.body;
    if (!file || !fileName) {
      return res.status(400).json({ message: "File and fileName are required" });
    }

    // Try Cloudinary upload if configuration is provided in env
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_UPLOAD_PRESET) {
      try {
        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/upload`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              file: file,
              upload_preset: process.env.CLOUDINARY_UPLOAD_PRESET,
              public_id: `${Date.now()}-${fileName.split(".")[0].replace(/[^a-zA-Z0-9]/g, "_")}`,
            }),
          }
        );
        const data = await response.json();
        if (data.secure_url) {
          return res.status(201).json({ url: data.secure_url });
        }
      } catch (uploadError) {
        console.warn("Cloudinary upload failed, falling back to local storage:", uploadError.message);
      }
    }
    
    // Fallback: Local static storage
    const matches = file.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ message: "Invalid base64 format" });
    }
    
    const dataBuffer = Buffer.from(matches[2], 'base64');
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    const safeFileName = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const filePath = path.join(uploadsDir, safeFileName);
    
    fs.writeFileSync(filePath, dataBuffer);
    
    res.status(201).json({ url: `/uploads/${safeFileName}` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/analytics
export const getAnalytics = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [userGrowth, revenueTrend, enrollmentTrend, enrollmentsForCategories] = await Promise.all([
      // 1. User Growth
      User.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
      ]),
      // 2. Revenue Trend
      Payment.aggregate([
        { $match: { status: "completed", createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            total: { $sum: "$amount" },
          },
        },
      ]),
      // 3. Enrollment Trend
      Enrollment.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
      ]),
      // 4. Enrollments to calculate category distribution
      Enrollment.find().populate("courseId", "category").lean(),
    ]);

    // Format monthly data with padding
    const labels = [];
    const d = new Date();
    d.setDate(1);
    for (let i = 5; i >= 0; i--) {
      const temp = new Date(d);
      temp.setMonth(d.getMonth() - i);
      const year = temp.getFullYear();
      const month = String(temp.getMonth() + 1).padStart(2, "0");
      labels.push(`${year}-${month}`);
    }

    const userMap = {};
    userGrowth.forEach((u) => { userMap[u._id] = u.count; });

    const revenueMap = {};
    revenueTrend.forEach((r) => { revenueMap[r._id] = r.total; });

    const enrollmentMap = {};
    enrollmentTrend.forEach((e) => { enrollmentMap[e._id] = e.count; });

    const monthlyTrends = labels.map((label) => ({
      month: label,
      users: userMap[label] || 0,
      revenue: revenueMap[label] || 0,
      enrollments: enrollmentMap[label] || 0,
    }));

    // Format Category distribution
    const categoryMap = {};
    enrollmentsForCategories.forEach((e) => {
      if (e.courseId) {
        const cat = e.courseId.category || "General";
        categoryMap[cat] = (categoryMap[cat] || 0) + 1;
      }
    });

    const categoryDistribution = Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value,
    }));

    res.json({
      monthlyTrends,
      categoryDistribution,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
