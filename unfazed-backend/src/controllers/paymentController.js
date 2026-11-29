
import Payment from "../models/Payment.js";
import Razorpay from "razorpay";
import Package from "../models/Package.js";
import Client from "../models/Client.js";
import ClientPackage from "../models/ClientPackage.js";
import crypto from "crypto";

// Check Razorpay Test Mode configuration
const isTestModeConfigured = () => {
  return (
    process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
    process.env.RAZORPAY_KEY_SECRET
  );
};

// Create a client package after successful payment
const createClientPackageForPayment = async (payment) => {
  if (!payment || payment.paymentStatus !== "successful") {
    return null;
  }

  // Check whether this payment already has a client package
  const existingPackage = await ClientPackage.findOne({
    payment: payment._id,
  });

  if (existingPackage) {
    return existingPackage;
  }

  // Find the purchased package details
  const purchasedPackage = await Package.findById(payment.package);

  if (!purchasedPackage) {
    throw new Error("Purchased package not found.");
  }

  if (
    !Number.isInteger(purchasedPackage.sessionsIncluded) ||
    purchasedPackage.sessionsIncluded < 1 ||
    !Number.isFinite(purchasedPackage.validityDays) ||
    purchasedPackage.validityDays < 1
  ) {
    throw new Error("Purchased package has invalid session or validity details.");
  }

  const purchaseDate = payment.paidAt || new Date();

  const expiryDate = new Date(
    purchaseDate.getTime() +
      purchasedPackage.validityDays * 24 * 60 * 60 * 1000
  );

  try {
    return await ClientPackage.findOneAndUpdate(
      { payment: payment._id },
      {
        $setOnInsert: {
          therapist: payment.therapist,
          client: payment.client,
          package: purchasedPackage._id,
          payment: payment._id,
          sessionsTotal: purchasedPackage.sessionsIncluded,
          sessionsUsed: 0,
          purchaseDate,
          expiryDate,
          status: "active",
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );
  } catch (error) {
    // Handle simultaneous duplicate creation attempts
    if (error.code === 11000) {
      return ClientPackage.findOne({
        payment: payment._id,
      });
    }

    throw error;
  }
};

// Get payment history for the logged-in client
export const getMyPayments = async (req, res) => {
  try {
    if (req.userRole !== "client") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const payments = await Payment.find({
      client: req.user._id,
    })
      .select(
        "amount currency paymentStatus paymentMethod paymentId paidAt createdAt package"
      )
      .populate("package", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get client payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch payment history",
    });
  }
};

// Get payment history for the logged-in therapist
export const getTherapistPayments = async (req, res) => {
  try {
    if (req.userRole !== "therapist") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const payments = await Payment.find({
      therapist: req.user._id,
    })
      .populate("client", "name email")
      .populate("session", "sessionDate startTime endTime")
      .populate("package", "name")
      .select(
        "client session package amount currency paymentStatus paymentMethod paymentId paidAt createdAt"
      )
      .sort({ createdAt: -1 });

    const totalEarnings = payments
      .filter((payment) => payment.paymentStatus === "successful")
      .reduce((total, payment) => total + payment.amount, 0);

    return res.status(200).json({
      success: true,
      count: payments.length,
      totalEarnings,
      payments,
    });
  } catch (error) {
    console.error("Get therapist payments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch therapist payments",
    });
  }
};

// Client: Create a Razorpay payment order
export const createPaymentOrder = async (req, res) => {
  try {
    const { packageId } = req.body;

    if (!packageId) {
      return res.status(400).json({
        success: false,
        message: "Package ID is required.",
      });
    }

    // Require Razorpay Test Mode credentials
    if (!isTestModeConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Razorpay Test Mode credentials are required.",
      });
    }

    // Find logged-in client
    const client = await Client.findById(req.user._id);

    if (!client || !client.therapist) {
      return res.status(404).json({
        success: false,
        message: "Client or assigned therapist not found.",
      });
    }

    // Find active package belonging to assigned therapist
    const selectedPackage = await Package.findOne({
      _id: packageId,
      therapist: client.therapist,
      isActive: true,
    });

    if (!selectedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found or unavailable.",
      });
    }

    // Convert INR to paise
    const amount = Math.round(selectedPackage.price * 100);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid package price.",
      });
    }

    // Initialize Razorpay
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `unfazed_${Date.now()}`,
    });

    // Save pending payment
    const payment = await Payment.create({
      therapist: client.therapist,
      client: client._id,
      package: selectedPackage._id,
      amount: selectedPackage.price,
      currency: "INR",
      orderId: order.id,
      paymentStatus: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully.",
      keyId: process.env.RAZORPAY_KEY_ID,
      order,
      paymentId: payment._id,
    });
  } catch (error) {
    console.error("Create payment order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order.",
    });
  }
};

// Client: Verify Razorpay payment
export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment verification details are required.",
      });
    }

    // Require Razorpay Test Mode credentials
    if (!isTestModeConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Razorpay Test Mode credentials are required.",
      });
    }

    // Find payment belonging to logged-in client
    const payment = await Payment.findOne({
      orderId: razorpay_order_id,
      client: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found.",
      });
    }

    // Handle repeated verification
    if (payment.paymentStatus === "successful") {
      if (payment.paymentId === razorpay_payment_id) {
        await createClientPackageForPayment(payment);

        return res.status(200).json({
          success: true,
          message: "Payment already verified.",
          payment,
        });
      }

      return res.status(409).json({
        success: false,
        message: "This order has already been paid.",
      });
    }

    if (payment.paymentStatus !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This payment cannot be verified.",
      });
    }

    // Generate expected Razorpay signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const received = Buffer.from(razorpay_signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    // Compare signatures safely
    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    // Verify payment directly with Razorpay
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    const expectedAmount = Math.round(payment.amount * 100);

    // Confirm order, amount, currency and captured status
    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.amount !== expectedAmount ||
      razorpayPayment.currency !== payment.currency ||
      razorpayPayment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment has not been successfully captured.",
      });
    }

    // Update only the pending payment belonging to this client
    const verifiedPayment = await Payment.findOneAndUpdate(
      {
        _id: payment._id,
        client: req.user._id,
        paymentStatus: "pending",
      },
      {
        $set: {
          paymentId: razorpay_payment_id,
          paymentStatus: "successful",
          paymentMethod: razorpayPayment.method || "",
          paidAt: new Date(),
        },
      },
      { new: true }
    );

    if (!verifiedPayment) {
      return res.status(409).json({
        success: false,
        message: "Payment status has already changed.",
      });
    }

    // Create the client's purchased package
    await createClientPackageForPayment(verifiedPayment);

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully.",
      payment: verifiedPayment,
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment.",
    });
  }
};

// Razorpay Webhook: Handle payment events
export const handlePaymentWebhook = async (req, res) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!signature || !webhookSecret) {
      return res.status(400).json({
        success: false,
        message: "Webhook signature or secret is missing.",
      });
    }

    if (!Buffer.isBuffer(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Raw webhook body is required.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body)
      .digest("hex");

    const received = Buffer.from(signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature.",
      });
    }

    const event = JSON.parse(req.body.toString("utf8"));
    const paymentEntity = event.payload?.payment?.entity;

    if (
      !paymentEntity ||
      !paymentEntity.order_id ||
      !paymentEntity.id
    ) {
      return res.status(200).json({
        success: true,
        message: "Webhook event ignored.",
      });
    }

    const payment = await Payment.findOne({
      orderId: paymentEntity.order_id,
    });

    if (!payment) {
      return res.status(200).json({
        success: true,
        message: "Payment record not found. Event ignored.",
      });
    }

    if (
      paymentEntity.amount !== Math.round(payment.amount * 100) ||
      paymentEntity.currency !== payment.currency
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount or currency mismatch.",
      });
    }

    // Handle successful payment capture
    if (event.event === "payment.captured") {
      if (paymentEntity.status !== "captured") {
        return res.status(400).json({
          success: false,
          message: "Payment is not captured.",
        });
      }

      const updatedPayment = await Payment.findOneAndUpdate(
        {
          _id: payment._id,
          paymentStatus: { $in: ["pending", "failed"] },
        },
        {
          $set: {
            paymentId: paymentEntity.id,
            paymentStatus: "successful",
            paymentMethod: paymentEntity.method || "",
            paidAt: paymentEntity.created_at
              ? new Date(paymentEntity.created_at * 1000)
              : new Date(),
          },
        },
        { new: true }
      );

      // Use the updated record or retrieve the already-processed record
      const finalPayment =
        updatedPayment || (await Payment.findById(payment._id));

      // Create the client package only for this captured payment
      if (
        finalPayment?.paymentStatus === "successful" &&
        finalPayment.paymentId === paymentEntity.id
      ) {
        await createClientPackageForPayment(finalPayment);
      }

      return res.status(200).json({
        success: true,
        message: updatedPayment
          ? "Payment captured successfully."
          : "Payment already processed.",
      });
    }

    // Handle failed payment attempt
    if (event.event === "payment.failed") {
      await Payment.findOneAndUpdate(
        {
          _id: payment._id,
          paymentStatus: "pending",
        },
        {
          $set: {
            paymentId: paymentEntity.id,
            paymentStatus: "failed",
            paymentMethod: paymentEntity.method || "",
          },
        },
        { new: true }
      );
    }

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully.",
    });
  } catch (error) {
    console.error("Payment webhook error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process payment webhook.",
    });
  }
};

