
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Payment.css";

export default function Payment() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await axiosInstance.get(
          "/payments/my-payments"
        );

        setPayments(response.data.payments || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load payment history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (amount, currency) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
    }).format(amount);

  const handleDownloadInvoice = async (paymentId) => {
    try {
      setDownloadingId(paymentId);
      setError("");

      const response = await axiosInstance.get(
        `/invoices/${paymentId}`,
        {
          responseType: "blob",
        }
      );

      const file = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = window.URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = url;
      link.download = `invoice-${paymentId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Unable to download invoice. Please try again.");
    } finally {
      setDownloadingId("");
    }
  };

  return (
    <section className="client-content">
      <div className="client-welcome">
        <p>YOUR TRANSACTIONS</p>
        <h1>Payments</h1>
        <p>View your payment history and transaction details.</p>
      </div>

      <div className="client-payments-container">
        {loading && <p>Loading payments...</p>}

        {!loading && error && (
          <p className="client-payment-error">{error}</p>
        )}

        {!loading && !error && payments.length === 0 && (
          <div className="client-payment-empty">
            <span>₹</span>
            <h3>No payments yet</h3>
            <p>Your transactions will appear here.</p>
          </div>
        )}

        {!loading && payments.length > 0 && (
          <div className="client-payment-list">
            {payments.map((payment) => (
              <article
                className="client-payment-card"
                key={payment._id}
              >
                <div>
                  <h3>
                    {formatAmount(payment.amount, payment.currency)}
                  </h3>

                  <p>
                    {formatDate(payment.paidAt || payment.createdAt)}
                  </p>

                  {payment.package?.name && (
                    <p>Package: {payment.package.name}</p>
                  )}

                  <span>
                    {payment.paymentMethod ||
                      "Payment method unavailable"}
                  </span>

                  {payment.paymentId && (
                    <p>Transaction ID: {payment.paymentId}</p>
                  )}

                  {payment.paymentStatus === "successful" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadInvoice(payment._id)
                      }
                      disabled={downloadingId !== ""}
                      className="client-download-invoice-button"
                    >
                      {downloadingId === payment._id
                        ? "Downloading..."
                        : "Download Invoice"}
                    </button>
                  )}
                </div>

                <span
                  className={`client-payment-status ${payment.paymentStatus}`}
                >
                  {payment.paymentStatus}
                </span>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
