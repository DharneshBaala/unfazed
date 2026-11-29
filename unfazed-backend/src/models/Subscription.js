
import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    therapist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
    },

    tier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptionTierConfig",
      required: true,
    },

    billingCycle: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },

    amount: {
  type: Number,
  required: true,
  min: 0,
},

currency: {
  type: String,
  default: "INR",
},

    status: {
      type: String,
      enum: [
        "pending",
        "trialing",
        "active",
        "past_due",
        "cancelled",
        "expired",
      ],
      default: "pending",
    },

    startDate: {
      type: Date,
    },

    endDate: {
      type: Date,
    },

    autoRenew: {
      type: Boolean,
      default: false,
    },

    cancelledAt: {
      type: Date,
    },

    paymentProvider: {
      type: String,
      enum: ["razorpay"],
      default: "razorpay",
    },

    paymentId: {
      type: String,
      default: "",
    },

    orderId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({
  therapist: 1,
  status: 1,
});

const Subscription = mongoose.model(
  "Subscription",
  subscriptionSchema
);

export default Subscription;
