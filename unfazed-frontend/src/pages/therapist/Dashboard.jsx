
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import "./Dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    totalClients: 0,
    totalSessions: 0,
    upcomingSessions: 0,
    totalEarnings: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get(
          "/analytics/therapist/dashboard"
        );

        setStats(response.data.dashboard);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  return (
    <div className="therapist-dashboard">
      <div className="therapist-dashboard-header">
        <div>
          <h1>Welcome, {user?.name || "Therapist"}</h1>
          <p>Here's an overview of your practice.</p>
        </div>
      </div>

      {error && <p className="dashboard-error">{error}</p>}

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <div className="therapist-stats-grid">
            <div className="therapist-stat-card">
              <h3>Total Clients</h3>
              <p>{stats.totalClients}</p>
            </div>

            <div className="therapist-stat-card">
              <h3>Total Sessions</h3>
              <p>{stats.totalSessions}</p>
            </div>

            <div className="therapist-stat-card">
              <h3>Upcoming Sessions</h3>
              <p>{stats.upcomingSessions}</p>
            </div>

            <div className="therapist-stat-card">
              <h3>Total Earnings</h3>
              <p>
                ₹{stats.totalEarnings.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="therapist-dashboard-section">
            <h2>Getting Started</h2>
            <p>
              Your therapist dashboard will help you manage clients,
              appointments, schedules, notes, and payments.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
