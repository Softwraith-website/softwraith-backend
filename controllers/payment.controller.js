import crypto from "crypto";
import Razorpay from "razorpay";
import Course from "../models/Course.js";
import Payment from "../models/Payment.js";
import Enrollment from "../models/Enrollment.js";

const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// CREATE ORDER
export const createOrder = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.price <= 0) {
      return res.status(400).json({ message: "This course is free, no payment required" });
    }

    const receipt = `rcpt_${Date.now()}`;
    const amount = course.price;
    const razorpay = getRazorpayInstance();

    if (razorpay) {
      // Real Razorpay integration
      const options = {
        amount: Math.round(amount * 100), // in paise
        currency: "INR",
        receipt,
      };

      const order = await razorpay.orders.create(options);

      await Payment.create({
        user: req.user._id,
        course: courseId,
        razorpayOrderId: order.id,
        amount,
        receipt,
        status: "pending",
      });

      return res.status(201).json({
        simulated: false,
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      });
    } else {
      // Simulated Razorpay integration (Development fallback)
      console.warn("Razorpay credentials not configured - using simulation mode");
      const fakeOrderId = `order_fake_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

      await Payment.create({
        user: req.user._id,
        course: courseId,
        razorpayOrderId: fakeOrderId,
        amount,
        receipt,
        status: "pending",
      });

      return res.status(201).json({
        simulated: true,
        orderId: fakeOrderId,
        amount: amount * 100,
        currency: "INR",
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// VERIFY PAYMENT & CREATE ENROLLMENT
export const verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, simulated } = req.body;

    const payment = await Payment.findOne({ razorpayOrderId });
    if (!payment) {
      return res.status(404).json({ message: "Payment record not found" });
    }

    if (simulated || !getRazorpayInstance()) {
      // Simulated payment verification
      payment.status = "completed";
      payment.razorpayPaymentId = razorpayPaymentId || `pay_fake_${Date.now()}`;
      payment.razorpaySignature = razorpaySignature || "sig_fake_simulated";
      await payment.save();

      // Create enrollment
      const enrollment = await Enrollment.create({
        userId: payment.user,
        courseId: payment.course,
      });

      return res.json({
        message: "Payment simulated successfully",
        payment,
        enrollment,
      });
    }

    // Real signature verification
    const body = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpaySignature) {
      payment.status = "completed";
      payment.razorpayPaymentId = razorpayPaymentId;
      payment.razorpaySignature = razorpaySignature;
      await payment.save();

      // Create enrollment
      const enrollment = await Enrollment.create({
        userId: payment.user,
        courseId: payment.course,
      });

      res.json({
        message: "Payment verified successfully",
        payment,
        enrollment,
      });
    } else {
      payment.status = "failed";
      await payment.save();
      res.status(400).json({ message: "Payment verification failed: invalid signature" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY PAYMENTS
export const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate("course", "title description")
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET ALL PAYMENTS (Admin)
export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("user", "name email")
      .populate("course", "title price")
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
