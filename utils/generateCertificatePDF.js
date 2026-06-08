import PDFDocument from "pdfkit";

export const generateCertificatePDF = (doc, data) => {
  const { studentName, courseTitle, certificateNumber, dateString } = data;

  // Background color
  doc.rect(0, 0, doc.page.width, doc.page.height).fill("#FAF9F6");

  // Outer border (thin)
  doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40)
     .lineWidth(1.5)
     .stroke("#2C3E50");

  // Inner border (thick gold)
  doc.rect(26, 26, doc.page.width - 52, doc.page.height - 52)
     .lineWidth(4)
     .stroke("#D4AF37");

  // Corner decorations
  // Top Left
  doc.rect(34, 34, 20, 20).fill("#D4AF37");
  // Top Right
  doc.rect(doc.page.width - 54, 34, 20, 20).fill("#D4AF37");
  // Bottom Left
  doc.rect(34, doc.page.height - 54, 20, 20).fill("#D4AF37");
  // Bottom Right
  doc.rect(doc.page.width - 54, doc.page.height - 54, 20, 20).fill("#D4AF37");

  // Softwraith branding
  doc.fillColor("#111827");
  doc.fontSize(22);
  doc.font("Helvetica-Bold");
  doc.text("SOFTWRAITH SOLUTIONS", 0, 80, { align: "center" });

  doc.fontSize(10);
  doc.font("Helvetica");
  doc.fillColor("#4B5563");
  doc.text("BUILD  |  LEARN  |  GROW", 0, 110, { align: "center" });

  // Main title
  doc.fontSize(32);
  doc.font("Times-BoldItalic");
  doc.fillColor("#C5A029");
  doc.text("Certificate of Completion", 0, 170, { align: "center" });

  doc.fontSize(14);
  doc.font("Helvetica");
  doc.fillColor("#4B5563");
  doc.text("This is proudly presented to", 0, 230, { align: "center" });

  // Student Name
  doc.fontSize(28);
  doc.font("Helvetica-Bold");
  doc.fillColor("#111827");
  doc.text(studentName, 0, 270, { align: "center" });

  // Course text
  doc.fontSize(14);
  doc.font("Helvetica");
  doc.fillColor("#4B5563");
  doc.text("for successfully completing all requirements of the training program", 0, 320, { align: "center" });

  // Course Title
  doc.fontSize(22);
  doc.font("Helvetica-Bold");
  doc.fillColor("#2563EB");
  doc.text(courseTitle, 0, 360, { align: "center" });

  // Footer: Date and Certificate Number
  doc.fontSize(10);
  doc.font("Helvetica");
  doc.fillColor("#6B7280");
  doc.text(`Date of Issue: ${dateString}`, 80, 480);
  doc.text(`Certificate No: ${certificateNumber}`, 80, 500);

  // Signatures
  doc.moveTo(doc.page.width - 280, 480)
     .lineTo(doc.page.width - 80, 480)
     .lineWidth(1)
     .stroke("#9CA3AF");

  doc.fontSize(11);
  doc.font("Helvetica-Bold");
  doc.fillColor("#111827");
  doc.text("Authorized Signature", doc.page.width - 280, 490, { width: 200, align: "center" });
  
  doc.fontSize(9);
  doc.font("Helvetica");
  doc.fillColor("#6B7280");
  doc.text("Softwraith Training Director", doc.page.width - 280, 508, { width: 200, align: "center" });

  // End Document
  doc.end();
};
