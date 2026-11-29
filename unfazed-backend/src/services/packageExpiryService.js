
import ClientPackage from "../models/ClientPackage.js";
import Subscription from "../models/Subscription.js";

export const expireClientPackages = async () => {
  try {
    const now = new Date();

    // Expire client packages
    const packageResult = await ClientPackage.updateMany(
      {
        status: "active",
        expiryDate: { $lte: now },
      },
      {
        $set: {
          status: "expired",
        },
      }
    );

    // Expire therapist subscriptions
    const subscriptionResult = await Subscription.updateMany(
      {
        status: "active",
        endDate: { $lte: now },
      },
   
      {
        $set: {
          status: "expired",
        },
      }
      
    );

    console.log(
      `Expired client packages: ${packageResult.modifiedCount}`
    );

    console.log(
      `Expired therapist subscriptions: ${subscriptionResult.modifiedCount}`
    );

    return {
      expiredPackages: packageResult.modifiedCount,
      expiredSubscriptions: subscriptionResult.modifiedCount,
    };
  } catch (error) {
    console.error("Expiry service error:", error);
    return {
      expiredPackages: 0,
      expiredSubscriptions: 0,
    };
  }
};
