import dotenv from "dotenv";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import ServiceRequest from "../models/ServiceRequest.js";
import Contact from "../models/Contact.js";
import Payment from "../models/Payment.js";

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    console.log("Connected to DB successfully!");
    
    console.log("Testing stats query...");
    const [users, courses, enrollments, services, contacts, payments] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      ServiceRequest.countDocuments(),
      Contact.countDocuments(),
      Payment.find({ status: "completed" }).select("amount"),
    ]);
    const revenue = payments.reduce((sum, p) => sum + p.amount, 0);
    console.log("Stats count:", { users, courses, enrollments, services, contacts, revenue });

    console.log("Testing activity query...");
    const [actUsers, actCourses, actServices, actContacts] = await Promise.all([
      User.find().select("name email role createdAt").sort({ createdAt: -1 }).limit(5),
      Course.find().select("title isPublished createdAt").sort({ createdAt: -1 }).limit(5),
      ServiceRequest.find().populate("userId", "name email").sort({ createdAt: -1 }).limit(5),
      Contact.find().sort({ createdAt: -1 }).limit(5),
    ]);
    console.log("Activity results loaded successfully!");
    console.log("Services activity count:", actServices.length);
    process.exit(0);
  } catch (error) {
    console.error("DB Query Error:", error);
    process.exit(1);
  }
};

run();
