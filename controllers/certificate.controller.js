import Certificate from "../models/Certificate.js";
import Enrollment from "../models/Enrollment.js";
import PDFDocument from "pdfkit";
import { generateCertificatePDF } from "../utils/generateCertificatePDF.js";

// GENERATE CERTIFICATE
export const generateCertificate = async (req, res) => {
  try {
    const { enrollmentId } = req.params;

    const enrollment = await Enrollment.findOne({
      _id: enrollmentId,
      userId: req.user._id,
    }).populate("courseId");

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found" });
    }

    if (enrollment.progress < 100) {
      return res.status(400).json({ message: "Course is not completed yet" });
    }

    // Check if certificate already exists
    let certificate = await Certificate.findOne({
      user: req.user._id,
      course: enrollment.courseId._id,
    });

    if (certificate) {
      return res.json({ message: "Certificate already generated", certificate });
    }

    // Generate unique certificate number
    const certNo = `SW-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    certificate = await Certificate.create({
      user: req.user._id,
      course: enrollment.courseId._id,
      enrollment: enrollmentId,
      certificateNumber: certNo,
    });

    res.status(201).json({ message: "Certificate generated successfully", certificate });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MY CERTIFICATES
export const getMyCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({ user: req.user._id })
      .populate("course")
      .sort({ createdAt: -1 });

    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DOWNLOAD CERTIFICATE PDF
export const downloadCertificate = async (req, res) => {
  try {
    const { id } = req.params;

    const certificate = await Certificate.findById(id)
      .populate("user")
      .populate("course");

    if (!certificate) {
      return res.status(404).json({ message: "Certificate not found" });
    }

    // Verify ownership (unless admin)
    if (certificate.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized access to certificate" });
    }

    const doc = new PDFDocument({
      size: "LETTER",
      layout: "landscape",
      margin: 0,
    });

    const dateString = new Date(certificate.issuedAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // Set Response Headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Certificate-${certificate.course.title.replace(/\s+/g, "_")}.pdf"`
    );

    // Pipe PDF doc to response
    doc.pipe(res);

    generateCertificatePDF(doc, {
      studentName: certificate.user.name,
      courseTitle: certificate.course.title,
      certificateNumber: certificate.certificateNumber,
      dateString,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// VERIFY CERTIFICATE (Public)
export const verifyCertificate = async (req, res) => {
  try {
    const { certificateNumber } = req.params;

    const certificate = await Certificate.findOne({ certificateNumber })
      .populate("user", "name email")
      .populate("course", "title description duration");

    if (!certificate) {
      return res.status(404).json({ message: "Invalid Certificate Number" });
    }

    res.json({
      valid: true,
      studentName: certificate.user.name,
      courseTitle: certificate.course.title,
      issuedAt: certificate.issuedAt,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
