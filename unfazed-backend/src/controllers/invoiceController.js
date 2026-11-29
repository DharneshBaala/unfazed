
import PDFDocument from "pdfkit";
import Payment from "../models/Payment.js";

export const downloadInvoice = async (req, res) => {
  try {
    if (req.userRole !== "client") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const payment = await Payment.findOne({
      _id: req.params.paymentId,
      client: req.user._id,
      paymentStatus: "successful",
    }).populate("package", "name sessionsIncluded validityDays");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Successful payment not found",
      });
    }

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${payment._id}.pdf`
    );

    doc.pipe(res);

    doc.fontSize(24).text("UNFAZED", { align: "center" });
    doc.moveDown();
    doc.fontSize(18).text("PAYMENT INVOICE", { align: "center" });
    doc.moveDown(2);

    doc.fontSize(12).text(`Invoice ID: ${payment._id}`);
    doc.text(`Payment Date: ${
      payment.paidAt
        ? new Date(payment.paidAt).toLocaleDateString("en-IN")
        : new Date(payment.createdAt).toLocaleDateString("en-IN")
    }`);

    doc.text(`Transaction ID: ${payment.paymentId || "N/A"}`);
    doc.moveDown();

    doc.fontSize(14).text("Payment Details");
    doc.moveDown();

    doc.fontSize(12).text(
      `Package: ${payment.package?.name || "Therapy Package"}`
    );

    if (payment.package) {
      doc.text(
        `Sessions Included: ${payment.package.sessionsIncluded}`
      );
      doc.text(
        `Validity: ${payment.package.validityDays} days`
      );
    }

    doc.moveDown();
    doc.text(
      `Amount Paid: ${new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: payment.currency || "INR",
      }).format(payment.amount)}`
    );

    doc.text("Payment Status: Successful");
    doc.moveDown(2);

    doc.fontSize(11).text(
      "Thank you for choosing Unfazed.",
      { align: "center" }
    );

    doc.end();
  } catch (error) {
    console.error("Invoice generation error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to generate invoice",
      });
    }
  }
};
