
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./ClientPackages.css";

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



export default function ClientPackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingPackageId, setProcessingPackageId] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get("/packages/available");

        setPackages(response.data.packages || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load available packages."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const handlePurchase = async (pkg) => {
    try {
      setProcessingPackageId(pkg._id);
      setMessage("");
      setError("");

      // Load Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      // Create payment order on backend
      const orderResponse = await axiosInstance.post(
        "/payments/create-order",
        {
          packageId: pkg._id,
        }
      );

      const { keyId, order, paymentId } = orderResponse.data;

      if (!keyId || !order?.id || !paymentId) {
        throw new Error("Invalid payment order response from server.");
      }

      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Unfazed",
        description: `Purchase ${pkg.name}`,
        order_id: order.id,

        handler: async (response) => {
          try {
            const verificationResponse = await axiosInstance.post(
              "/payments/verify",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }
            );

            if (verificationResponse.data.success) {
              setMessage(
                `Payment successful! ${pkg.name} has been purchased.`
              );
            } else {
              setError("Payment verification was unsuccessful.");
            }
          } catch (err) {
            setError(
              err.response?.data?.message ||
                "Payment verification failed. Please contact support."
            );
          } finally {
            setProcessingPackageId("");
          }
        },

        modal: {
          ondismiss: () => {
            setProcessingPackageId("");
          },
        },

        theme: {
          color: "#173f3a",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setError(
          response.error?.description || "Payment could not be completed."
        );
        setProcessingPackageId("");
      });

      razorpay.open();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start payment."
      );

      setProcessingPackageId("");
    }
  };

  if (loading) {
    return (
      <div className="client-packages-message">
        Loading packages...
      </div>
    );
  }

  if (error && packages.length === 0) {
    return (
      <div className="client-packages-error">
        {error}
      </div>
    );
  }

  return (
    <div className="client-packages-page">
      <div className="client-packages-header">
        <h2>Therapy Packages</h2>
        <p>Explore the packages offered by your therapist.</p>
      </div>

      {message && (
        <div className="client-packages-message">
          {message}
        </div>
      )}

      {error && (
        <div className="client-packages-error">
          {error}
        </div>
      )}

      {packages.length === 0 ? (
        <div className="client-packages-empty">
          <h3>No Packages Available</h3>
          <p>
            Your therapist has not published any active packages yet.
          </p>
        </div>
      ) : (
        <div className="client-packages-grid">
          {packages.map((pkg) => (
            <div className="client-package-card" key={pkg._id}>
              <h3>{pkg.name}</h3>

              {pkg.description && <p>{pkg.description}</p>}

              <div className="client-package-price">
                ₹{Number(pkg.price).toLocaleString("en-IN")}
              </div>

              <div className="client-package-details">
                <span>
                  <strong>{pkg.sessionsIncluded}</strong> Sessions
                </span>

                <span>
                  <strong>{pkg.validityDays}</strong> Days Validity
                </span>
              </div>

              {pkg.therapist && (
                <div className="client-package-therapist">
                  <span>Provided by</span>

                  <strong>
                    {pkg.therapist.practiceName ||
                      pkg.therapist.name ||
                      "Your Therapist"}
                  </strong>

                  {pkg.therapist.specialization && (
                    <small>{pkg.therapist.specialization}</small>
                  )}
                </div>
              )}

              <div className="client-package-status">
                Available
              </div>

              <button
                type="button"
                className="client-package-buy-button"
                onClick={() => handlePurchase(pkg)}
                disabled={processingPackageId !== ""}
              >
                {processingPackageId === pkg._id
                  ? "Processing..."
                  : "Buy Package"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
