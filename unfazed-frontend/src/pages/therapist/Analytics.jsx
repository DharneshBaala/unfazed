
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import "./Analytics.css";

export default function Analytics() {
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get(
          "/analytics/therapist/dashboard"
        );

        setAnalytics(response.data.dashboard);
      } catch (err) {
        if (err.response?.data?.code === "UPGRADE_REQUIRED") {
          setUpgradeRequired(true);
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to load analytics."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return <div className="analytics-page">Loading analytics...</div>;
  }

  if (upgradeRequired) {
    return (
      <div className="analytics-page">
        <div className="analytics-upgrade-prompt">
          <h2>Upgrade Required</h2>
          <p>Analytics is not included in your current subscription plan.</p>
          <p>
            Upgrade your subscription to view detailed practice analytics.
          </p>

          <button
            type="button"
            onClick={() => navigate("/therapist/subscription")}
          >
            View Subscription Plans
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="analytics-error">{error}</div>;
  }

  const revenueTrend = analytics?.revenueTrend || [];

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <h1>Analytics Dashboard</h1>
        <p>Track your therapy practice performance.</p>
      </div>

      <div className="analytics-cards">
        <div className="analytics-card">
          <h3>Active Clients</h3>
          <p>{analytics?.activeClients ?? 0}</p>
        </div>

        <div className="analytics-card">
          <h3>Total Clients</h3>
          <p>{analytics?.totalClients ?? 0}</p>
        </div>

        <div className="analytics-card">
          <h3>No-Show Rate</h3>
          <p>{analytics?.noShowRate ?? 0}%</p>
        </div>

        <div className="analytics-card">
          <h3>Total Revenue</h3>
          <p>
            ₹
            {(analytics?.totalEarnings ?? 0).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="revenue-section">
        <h2>Monthly Revenue Trend</h2>

        {revenueTrend.length === 0 ? (
          <p>No revenue data available yet.</p>
        ) : (
          <div className="revenue-list">
            {revenueTrend.map((item) => (
              <div
                className="revenue-item"
                key={`${item.year}-${item.month}`}
              >
                <span>
                  {new Date(
                    item.year,
                    item.month - 1
                  ).toLocaleString("en-IN", {
                    month: "short",
                    year: "numeric",
                  })}
                </span>

                <strong>
                  ₹{item.revenue.toLocaleString("en-IN")}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="analytics-footer">
        <p>
          Eligible sessions for no-show calculation:{" "}
          {analytics?.totalNoShowEligibleSessions ?? 0}
        </p>
        <p>
          Total no-shows: {analytics?.totalNoShows ?? 0}
        </p>
      </div>
    </div>
  );
}
