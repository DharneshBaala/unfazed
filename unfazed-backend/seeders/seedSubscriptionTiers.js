import "dotenv/config";
import connectDB from "../src/config/db.js";
import SubscriptionTierConfig from "../src/models/SubscriptionTierConfig.js";

const subscriptionTiers = [
  {
    name: "Basic",
    slug: "basic",
    description: "Basic features for independent therapists.",
    priceMonthly: 0,
    priceYearly: 0,
    currency: "INR",
    limits: {
      clients: 10,
      sessions: 20,
      storage: 1,
    },
    features: {
      onlineBooking: true,
      clientPortal: true,
      messaging: false,
      analytics: false,
      customProfile: false,
    },
    isActive: true,
    sortOrder: 1,
  },
  {
    name: "Professional",
    slug: "professional",
    description: "More features for growing therapy practices.",
    priceMonthly: 499,
    priceYearly: 4999,
    currency: "INR",
    limits: {
      clients: 50,
      sessions: 100,
      storage: 10,
    },
    features: {
      onlineBooking: true,
      clientPortal: true,
      messaging: true,
      analytics: true,
      customProfile: false,
    },
    isActive: true,
    sortOrder: 2,
  },
  {
    name: "Premium",
    slug: "premium",
    description: "Advanced features for established practices.",
    priceMonthly: 999,
    priceYearly: 9999,
    currency: "INR",
    limits: {
      clients: 200,
      sessions: 500,
      storage: 50,
    },
    features: {
      onlineBooking: true,
      clientPortal: true,
      messaging: true,
      analytics: true,
      customProfile: true,
    },
    isActive: true,
    sortOrder: 3,
  },
];

const seedSubscriptionTiers = async () => {
  try {
    await connectDB();

    for (const tier of subscriptionTiers) {
      await SubscriptionTierConfig.findOneAndUpdate(
        { slug: tier.slug },
        tier,
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Subscription tiers seeded successfully.");

    process.exit(0);
  } catch (error) {
    console.error("Subscription seeding failed:", error);
    process.exit(1);
  }
};

seedSubscriptionTiers();
