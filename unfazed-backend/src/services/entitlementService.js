
import Subscription from "../models/Subscription.js";
import Client from "../models/Client.js";

const getActiveSubscription = async (therapistId) => {
  return Subscription.findOne({
    therapist: therapistId,
    status: "active",
    startDate: { $lte: new Date() },
    endDate: { $gte: new Date() },
  }).populate("tier");
};

// Check feature access

export const canAccess = async (therapistId, featureKey) => {
  try {
    const subscription = await getActiveSubscription(therapistId);

    if (!subscription || !subscription.tier) {
      return false;
    }

    const tier = subscription.tier;

    const featureValue = tier.features?.[featureKey];

    const result = featureValue === true;

    console.log("CAN ACCESS RESULT:", {
      therapistId: therapistId.toString(),
      tierName: tier.name,
      featureKey,
      featureValue,
      result,
      valueType: typeof featureValue,
    });

    return result;
  } catch (error) {
    console.error("Entitlement check error:", error);
    return false;
  }
};



// Check whether the therapist can add another client
export const canAddClient = async (therapistId) => {
  try {
    const subscription = await getActiveSubscription(therapistId);

    if (!subscription || !subscription.tier) {
      return false;
    }

    const clientLimit = subscription.tier.limits?.clients;

    if (
      !Number.isInteger(clientLimit) ||
      clientLimit < 0
    ) {
      return false;
    }

  const activeClientCount = await Client.countDocuments({
  therapist: therapistId,
  accountStatus: { $in: ["active", "pending"] },
});

    return activeClientCount < clientLimit;
  } catch (error) {
    console.error("Client limit check error:", error);
    return false;
  }
};
