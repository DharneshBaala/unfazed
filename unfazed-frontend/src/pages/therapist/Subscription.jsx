
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Subscription.css";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

export default function Subscription() {
  const [tiers, setTiers] = useState([]);
  const [currentSubscription, setCurrentSubscription] =
    useState(null);

  const [billingCycle, setBillingCycle] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [processingTier, setProcessingTier] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch subscription plans and current subscription
  const fetchSubscriptionData = async () => {
    try {
      const [tiersResponse, subscriptionResponse] =
        await Promise.all([
          axiosInstance.get("/subscriptions/tiers"),
          axiosInstance.get("/subscriptions/my-subscription"),
        ]);

      setTiers(tiersResponse.data.tiers || []);

      setCurrentSubscription(
        subscriptionResponse.data.subscription || null
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load subscription information."
      );
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchSubscriptionData();
      setLoading(false);
    };

    loadData();
  }, []);

  // Format subscription price
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  // Purchase subscription
  const handlePurchase = async (tier) => {
    try {
      setError("");
      setSuccess("");
      setProcessingTier(tier._id);

      if (
        tier.priceMonthly === 0 &&
        tier.priceYearly === 0
      ) {
        setError(
          "The Basic plan is free and does not require checkout."
        );
        setProcessingTier("");
        return;
      }

      // Load Razorpay checkout script
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        setError("Unable to load Razorpay Checkout.");
        setProcessingTier("");
        return;
      }

      // Create payment order through backend
      const orderResponse = await axiosInstance.post(
        "/subscriptions/create-order",
        {
          tierId: tier._id,
          billingCycle,
        }
      );

      const {
        keyId,
        order,
        subscriptionId,
      } = orderResponse.data;

      if (!keyId || !order?.id || !subscriptionId) {
        throw new Error(
          "Invalid subscription order response from server."
        );
      }

      // Razorpay checkout options
      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Unfazed",
        description: `${tier.name} Subscription`,
        order_id: order.id,

        handler: async (response) => {
          try {
            setProcessingTier(tier._id);
            setError("");

            // Verify payment through backend
            const verifyResponse = await axiosInstance.post(
              "/subscriptions/verify-payment",
              {
                razorpay_order_id:
                  response.razorpay_order_id,

                razorpay_payment_id:
                  response.razorpay_payment_id,

                razorpay_signature:
                  response.razorpay_signature,

               
              }
            );

            if (verifyResponse.data.success) {
  setSuccess(
    "Subscription activated successfully!"
  );

  await fetchSubscriptionData();
} else {
  setError(
    verifyResponse.data.message ||
    "Payment verification failed."
  );
}
          } catch (err) {
            setError(
              err.response?.data?.message ||
                "Payment verification failed."
            );
          } finally {
            setProcessingTier("");
          }
        },

        modal: {
          ondismiss: () => {
            setProcessingTier("");
          },
        },

        theme: {
          color: "#173f3a",
        },
      };

      // Open Razorpay checkout
      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", (response) => {
        setError(
          response.error?.description ||
            "Payment was unsuccessful."
        );

        setProcessingTier("");
      });

      checkout.open();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start subscription checkout."
      );

      setProcessingTier("");
    }
  };

  if (loading) {
    return (
      <div className="subscription-page">
        Loading subscription plans...
      </div>
    );
  }

  return (
    <div className="subscription-page">

      <div className="subscription-header">
        <h1>Subscription Plans</h1>
        <p>
          Choose a plan that supports your therapy practice.
        </p>
      </div>

      {error && (
        <p className="subscription-error">
          {error}
        </p>
      )}

      {success && (
        <p className="subscription-success">
          {success}
        </p>
      )}

      {/* Current subscription */}
      {currentSubscription && (
        <div className="current-subscription">
          <h3>Your Current Subscription</h3>

          <p>
            Plan: {currentSubscription.tier?.name || "Unknown"}
          </p>

          <p>
            Status: {currentSubscription.status}
          </p>

          {currentSubscription.endDate && (
            <p>
              Valid Until:{" "}
              {new Date(
                currentSubscription.endDate
              ).toLocaleDateString("en-IN")}
            </p>
          )}
        </div>
      )}

      {/* Billing cycle selector */}
      <div className="billing-cycle-selector">

        <button
          type="button"
          className={
            billingCycle === "monthly" ? "active" : ""
          }
          onClick={() => setBillingCycle("monthly")}
        >
          Monthly
        </button>

        <button
          type="button"
          className={
            billingCycle === "yearly" ? "active" : ""
          }
          onClick={() => setBillingCycle("yearly")}
        >
          Yearly
        </button>

      </div>

      {/* Subscription plans */}
      <div className="subscription-grid">

        {tiers.map((tier) => {
          const price =
            billingCycle === "monthly"
              ? tier.priceMonthly
              : tier.priceYearly;

          const isCurrentPlan =
            currentSubscription?.tier?._id === tier._id &&
            currentSubscription?.status === "active";

          return (
            <div
              className="subscription-card"
              key={tier._id}
            >

              <h2>{tier.name}</h2>

              <p>{tier.description}</p>

              <h3>
                {formatPrice(price)} / {billingCycle}
              </h3>

              <div className="subscription-limits">

                <p>
                  Clients: {tier.limits.clients}
                </p>

                <p>
                  Sessions: {tier.limits.sessions}
                </p>

                <p>
                  Storage: {tier.limits.storage} GB
                </p>

              </div>

              <div className="subscription-features">

                <h4>Included Features</h4>

                {Object.entries(tier.features || {}).map(
                  ([feature, enabled]) => (
                    <p key={feature}>
                      {enabled ? "✓" : "✕"}{" "}
                      {feature.replace(/([A-Z])/g, " $1")}
                    </p>
                  )
                )}

              </div>

              <button
                type="button"
                disabled={
                  Boolean(processingTier) ||
                  isCurrentPlan ||
                  price === 0
                }
                className="subscription-button"
                onClick={() => handlePurchase(tier)}
              >
                {processingTier === tier._id
                  ? "Processing..."
                  : isCurrentPlan
                  ? "Current Plan"
                  : price === 0
                  ? "Free Plan"
                  : "Upgrade Plan"}
              </button>

            </div>
          );
        })}

      </div>
    </div>
  );
}
