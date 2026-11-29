
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalTherapists: 0,
    pendingTherapists: 0,
    approvedTherapists: 0,
    totalClients: 0,
  });

  const [recentTherapists, setRecentTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await axiosInstance.get("/admin/dashboard");

        setStats(response.data.summary);
        setRecentTherapists(response.data.recentTherapists || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const cards = [
    {
      title: "Total Therapists",
      value: stats.totalTherapists,
      color: "blue",
    },
    {
      title: "Pending Requests",
      value: stats.pendingTherapists,
      color: "orange",
    },
    {
      title: "Approved Therapists",
      value: stats.approvedTherapists,
      color: "green",
    },
    {
      title: "Total Clients",
      value: stats.totalClients,
      color: "purple",
    },
  ];

  if (loading) {
    return <div className="admin-loading">Loading dashboard...</div>;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to the Unfazed Admin Panel.</p>
        </div>
      </div>

      {error && <div className="admin-dashboard-error">{error}</div>}

      <div className="admin-stats-grid">
        {cards.map((card) => (
          <div
            className={`admin-stat-card ${card.color}`}
            key={card.title}
          >
            <h3>{card.title}</h3>
            <p>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Therapist Registrations */}
      <div className="admin-recent-section">
        <div className="admin-recent-header">
          <h2>Recent Therapist Registrations</h2>
          <p>Latest five therapist registrations.</p>
        </div>

        {recentTherapists.length === 0 ? (
          <div className="admin-empty-state">
            <h3>No Registrations Found</h3>
            <p>New therapist registrations will appear here.</p>
          </div>
        ) : (
          <div className="admin-recent-table-wrapper">
            <table className="admin-recent-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Qualification</th>
                  <th>Status</th>
                  <th>Registered Date</th>
                </tr>
              </thead>

              <tbody>
                {recentTherapists.map((therapist) => (
                  <tr key={therapist._id}>
                    <td>{therapist.name}</td>
                    <td>{therapist.email}</td>
                    <td>{therapist.qualification || "Not provided"}</td>
                    <td>
                      <span
                        className={`admin-recent-status ${therapist.accountStatus}`}
                      >
                        {therapist.accountStatus}
                      </span>
                    </td>
                    <td>
                      {therapist.createdAt
                        ? new Date(
                            therapist.createdAt
                          ).toLocaleDateString()
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
