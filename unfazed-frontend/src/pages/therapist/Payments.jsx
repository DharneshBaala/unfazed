import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Payments.css";

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get(
          "/payments/therapist-payments",
        );

        setPayments(response.data.payments || []);
        setTotalEarnings(response.data.totalEarnings || 0);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load payment information.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const formatAmount = (amount, currency = "INR") => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  const successfulPayments = payments.filter(
    (payment) => payment.paymentStatus === "successful",
  ).length;

  return (
    <div className="therapist-payments">
      <div className="payments-header">
        <div>
          <h1>Payments</h1>
          <p>Track your session payments and earnings.</p>
        </div>
      </div>

      <div className="earnings-card">
        <h3>Total Earnings</h3>
        <p>{formatAmount(totalEarnings)}</p>
      </div>

      <div className="earnings-card">
        <h3>Total Transactions</h3>
        <p>{payments.length}</p>
      </div>

      <div className="earnings-card">
        <h3>Successful Payments</h3>
        <p>{successfulPayments}</p>
      </div>

      {error && <p className="payments-error">{error}</p>}

      {loading ? (
        <p>Loading payments...</p>
      ) : payments.length === 0 ? (
        <div className="payments-empty">
          <h3>No Payments Yet</h3>
          <p>
            Your payment transactions will appear here when payments are
            recorded.
          </p>
        </div>
      ) : (
        <div className="payments-list">
          {payments.map((payment) => (
            <div className="payment-card" key={payment._id}>
              <div>
                <h3>{payment.client?.name || "Unknown Client"}</h3>

                <p>{payment.client?.email || "Email unavailable"}</p>

                <p>Package: {payment.package?.name || "Session Payment"}</p>

                <p>Transaction ID: {payment.paymentId || "Not available"}</p>

                <p>
                  {payment.createdAt
                    ? new Date(payment.createdAt).toLocaleDateString("en-IN")
                    : "Date unavailable"}
                </p>
              </div>

              <div className="payment-details">
                <strong>
                  {formatAmount(payment.amount, payment.currency)}
                </strong>

                <span className={`payment-status ${payment.paymentStatus}`}>
                  {payment.paymentStatus}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
