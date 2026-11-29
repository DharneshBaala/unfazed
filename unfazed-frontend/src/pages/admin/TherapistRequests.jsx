
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import "./TherapistRequests.css";

export default function TherapistRequests() {
  const navigate = useNavigate();

  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPendingTherapists = async () => {
      try {
        const response = await axiosInstance.get(
          "/admin/therapists/pending"
        );

        setTherapists(response.data.therapists || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load therapist requests."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPendingTherapists();
  }, []);

  if (loading) {
    return (
      <div className="admin-loading">
        Loading therapist requests...
      </div>
    );
  }

  return (
    <div className="admin-requests-page">
      <div className="admin-page-header">
        <h1>Therapist Requests</h1>
        <p>Review new therapist registrations.</p>
      </div>

      {error && (
        <div className="admin-dashboard-error">{error}</div>
      )}

      {!error && therapists.length === 0 && (
        <div className="admin-empty-state">
          <h3>No Pending Requests</h3>
          <p>
            There are no therapist applications waiting for review.
          </p>
        </div>
      )}

      <div className="admin-request-list">
        {therapists.map((therapist) => (
          <div
            className="admin-request-card"
            key={therapist._id}
          >
            <div className="admin-request-info">
              <h3>{therapist.name}</h3>
              <p>{therapist.email}</p>

              <div className="admin-request-details">
                <p>
                  <strong>Qualification:</strong>{" "}
                  {therapist.qualification || "Not provided"}
                </p>

                <p>
                  <strong>Experience:</strong>{" "}
                  {therapist.experience ?? 0} years
                </p>

                <p>
                  <strong>Specialization:</strong>{" "}
                  {therapist.specialization?.length
                    ? therapist.specialization.join(", ")
                    : "Not provided"}
                </p>

                <p>
                  <strong>Practice:</strong>{" "}
                  {therapist.practiceName || "Not provided"}
                </p>
              </div>
            </div>

            <div className="admin-request-actions">
              <span className="admin-pending-badge">
                Pending Review
              </span>

              <button
                type="button"
                className="admin-review-button"
                onClick={() =>
                  navigate(`/admin/therapists/${therapist._id}`)
                }
              >
                Review Application
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
