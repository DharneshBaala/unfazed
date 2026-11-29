import mongoose from "mongoose";

const subscriptionTierConfigSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    priceMonthly: {
      type: Number,
      required: true,
      min: 0,
    },

    priceYearly: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "INR",
    },

    limits: {
      clients: { type: Number, default: 10 },
      sessions: { type: Number, default: 20 },
      storage: { type: Number, default: 1 },
    },

    features: {
      onlineBooking: { type: Boolean, default: false },
      clientPortal: { type: Boolean, default: false },
      messaging: { type: Boolean, default: false },
      analytics: { type: Boolean, default: false },
      customProfile: { type: Boolean, default: false },
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const SubscriptionTierConfig = mongoose.model(
  "SubscriptionTierConfig",
  subscriptionTierConfigSchema
);

export default SubscriptionTierConfig;
