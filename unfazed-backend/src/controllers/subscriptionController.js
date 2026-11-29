
import crypto from "crypto";
import Razorpay from "razorpay";

import SubscriptionTierConfig from "../models/SubscriptionTierConfig.js";
import Subscription from "../models/Subscription.js";

// Check Razorpay Test Mode configuration
const isTestModeConfigured = () => {
  return (
    process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_") &&
    Boolean(process.env.RAZORPAY_KEY_SECRET)
  );
};

// Initialize Razorpay
const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// Get all active subscription tiers
export const getSubscriptionTiers = async (req, res) => {
  try {
    const tiers = await SubscriptionTierConfig.find({
      isActive: true,
    }).sort({ sortOrder: 1 });

    return res.status(200).json({
      success: true,
      tiers,
    });
  } catch (error) {
    console.error("Get subscription tiers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch subscription tiers",
    });
  }
};


// Get the logged-in therapist's current subscription
export const getMySubscription = async (req, res) => {
  try {
    const now = new Date();

    // First, find a currently active subscription
    let subscription = await Subscription.findOne({
      therapist: req.user._id,
      status: "active",
      startDate: { $lte: now },
      endDate: { $gte: now },
    })
      .populate("tier")
      .sort({ createdAt: -1 });

    // If no active subscription exists, show the latest subscription
    if (!subscription) {
      subscription = await Subscription.findOne({
        therapist: req.user._id,
      })
        .populate("tier")
        .sort({ createdAt: -1 });
    }

    return res.status(200).json({
      success: true,
      subscription,
    });
  } catch (error) {
    console.error("Get subscription error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch subscription",
    });
  }
};


// Create a subscription payment order
export const createSubscriptionOrder = async (req, res) => {
  try {
    const { tierId, billingCycle } = req.body;

    // Validate input
    if (!tierId || !["monthly", "yearly"].includes(billingCycle)) {
      return res.status(400).json({
        success: false,
        message: "Valid tier ID and billing cycle are required.",
      });
    }

    // Find active subscription tier
    const tier = await SubscriptionTierConfig.findOne({
      _id: tierId,
      isActive: true,
    });

    if (!tier) {
      return res.status(404).json({
        success: false,
        message: "Subscription plan not found.",
      });
    }

    // Get billing amount
    const amount =
      billingCycle === "monthly"
        ? tier.priceMonthly
        : tier.priceYearly;

    // Free Basic plan does not require payment
    if (amount === 0) {
      return res.status(400).json({
        success: false,
        message: "The free plan does not require a payment order.",
      });
    }

    // Validate amount
    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isInteger(Math.round(amount * 100))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription amount.",
      });
    }

    // Check Razorpay Test Mode
    if (!isTestModeConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Razorpay Test Mode credentials are required.",
      });
    }

    // Initialize Razorpay
    const razorpay = getRazorpayInstance();

    // Create Razorpay order
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: tier.currency || "INR",
      receipt: `sub_${Date.now()}`,
    });

    // Create a pending subscription
    const subscription = await Subscription.create({
      therapist: req.user._id,
      tier: tier._id,
      billingCycle,
      amount,
      currency: tier.currency || "INR",
      status: "pending",
      paymentProvider: "razorpay",
      orderId: order.id,
      autoRenew: false,
    });

    // Expire older pending subscription orders
    await Subscription.updateMany(
      {
        therapist: req.user._id,
        _id: { $ne: subscription._id },
        status: "pending",
        paymentProvider: "razorpay",
      },
      {
        $set: {
          status: "expired",
          endDate: new Date(),
        },
      }
    );

    return res.status(201).json({
      success: true,
      message: "Subscription order created.",
      keyId: process.env.RAZORPAY_KEY_ID,
      order,
      subscriptionId: subscription._id,
    });

  } catch (error) {
    console.error("Create subscription order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create subscription order.",
    });
  }
};



// Verify subscription payment
export const verifySubscriptionPayment = async (req, res) => {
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
    
    if (
  typeof razorpay_order_id !== "string" ||
  typeof razorpay_payment_id !== "string" ||
  typeof razorpay_signature !== "string" ||
  !/^order_[a-zA-Z0-9]+$/.test(razorpay_order_id) ||
  !/^pay_[a-zA-Z0-9]+$/.test(razorpay_payment_id)
) {
  return res.status(400).json({
    success: false,
    message: "Invalid payment verification details.",
  });
}
    
    if (!isTestModeConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Razorpay Test Mode credentials are required.",
      });
    }

    const subscription = await Subscription.findOne({
      therapist: req.user._id,
      orderId: razorpay_order_id,
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Pending subscription order not found.",
      });
    }

    if (subscription.status === "active") {
      if (subscription.paymentId === razorpay_payment_id) {
        return res.status(200).json({
          success: true,
          message: "Subscription payment already verified.",
        });
      }

      return res.status(409).json({
        success: false,
        message: "This subscription order has already been paid.",
      });
    }

    if (subscription.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This subscription cannot be verified.",
      });
    }

    if (
  typeof razorpay_signature !== "string" ||
  !/^[a-fA-F0-9]{64}$/.test(razorpay_signature)
) {
  return res.status(400).json({
    success: false,
    message: "Invalid payment signature.",
  });
}

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const received = Buffer.from(razorpay_signature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (
      received.length !== expected.length ||
      !crypto.timingSafeEqual(received, expected)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }


    

    const razorpay = getRazorpayInstance();

    const razorpayPayment =
      await razorpay.payments.fetch(razorpay_payment_id);

    const expectedAmount = Math.round(subscription.amount * 100);

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.amount !== expectedAmount ||
      razorpayPayment.currency !== subscription.currency ||
      razorpayPayment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment has not been successfully captured.",
      });
    }

    const now = new Date();

    const endDate = new Date(now);

if (subscription.billingCycle === "monthly") {
  const originalDay = endDate.getDate();

  endDate.setDate(1);
  endDate.setMonth(endDate.getMonth() + 1);

  const lastDay = new Date(
    endDate.getFullYear(),
    endDate.getMonth() + 1,
    0
  ).getDate();

  endDate.setDate(Math.min(originalDay, lastDay));
} else {
  endDate.setFullYear(endDate.getFullYear() + 1);
}
   
    // Activate the verified subscription first
    const activatedSubscription =
      await Subscription.findOneAndUpdate(
        {
          _id: subscription._id,
          therapist: req.user._id,
          status: "pending",
        },
        {
          $set: {
            status: "active",
            paymentId: razorpay_payment_id,
            startDate: now,
            endDate,
          },
        },
        { new: true }
      );

    if (!activatedSubscription) {
      return res.status(409).json({
        success: false,
        message: "Subscription status has already changed.",
      });
    }

    // Expire other active subscriptions after successful activation
    await Subscription.updateMany(
  {
    therapist: req.user._id,
    _id: { $ne: activatedSubscription._id },
    status: "active",
    startDate: { $lte: now },
  },
  {
    $set: {
      status: "expired",
      endDate: now,
    },
  }
);

    return res.status(200).json({
      success: true,
      message: "Subscription activated successfully.",
      subscription: activatedSubscription,
    });
  } catch (error) {
    console.error("Verify subscription payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify subscription payment.",
    });
  }
};
