
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./TherapistIntake.css";

export default function TherapistIntake() {
  const [intakes, setIntakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchIntakes = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get(
          "/therapists/intakes"
        );

        setIntakes(response.data.intakes || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load client intake forms."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchIntakes();
  }, []);

  return (
    <div className="therapist-intakes">
      <div className="therapist-intakes-header">
        <div>
          <h1>Client Intake Forms</h1>
          <p>
            Review intake information submitted by your clients.
          </p>
        </div>

        <span className="intakes-count">
          {intakes.length} Forms
        </span>
      </div>

      {error && (
        <p className="intakes-error">{error}</p>
      )}

      {loading ? (
        <p>Loading intake forms...</p>
      ) : intakes.length === 0 ? (
        <div className="intakes-empty">
          <h2>No Intake Forms Yet</h2>
          <p>
            Submitted client intake forms will appear here.
          </p>
        </div>
      ) : (
        <div className="intakes-list">
          {intakes.map((intake) => (
            <div
              className="intake-review-card"
              key={intake._id}
            >
              <div className="intake-review-header">
                <div>
                  <h2>
                    {intake.client?.name || "Unknown Client"}
                  </h2>
                  <p>{intake.client?.email}</p>
                  <p>
                    {intake.client?.phone || "No phone provided"}
                  </p>
                </div>

                <span
                  className={`intake-review-status ${intake.status}`}
                >
                  {intake.status}
                </span>
              </div>

              <div className="intake-review-details">
                <div>
                  <h3>Reason for Seeking Support</h3>
                  <p>
                    {intake.reasonForSeekingSupport ||
                      "Not provided"}
                  </p>
                </div>

                <div>
                  <h3>Client Goals</h3>
                  <p>{intake.goals || "Not provided"}</p>
                </div>

                <div>
                  <h3>Additional Background</h3>
                  <p>
                    {intake.relevantBackground ||
                      "Not provided"}
                  </p>
                </div>

                <div>
                  <h3>Preferred Session Type</h3>
                  <p>
                    {intake.preferredSessionType === "online"
                      ? "Online"
                      : intake.preferredSessionType === "in_person"
                      ? "In Person"
                      : "Not selected"}
                  </p>
                </div>
              </div>

              {/* Digital Consent Details */}
              <div className="intake-consent-review">
                <h3>Digital Consent</h3>

                <p>
                  <strong>Consent Status:</strong>{" "}
                  {intake.consentGiven
                    ? "Consent Accepted"
                    : "Consent Not Given"}
                </p>

                <p>
                  <strong>Consent Version:</strong>{" "}
                  {intake.consentVersion || "Not available"}
                </p>

                <p>
                  <strong>Consent Date:</strong>{" "}
                  {intake.consentAt
                    ? new Date(intake.consentAt).toLocaleString("en-IN")
                    : "Not recorded"}
                </p>
              </div>

              <div className="intake-review-date">
                Last Updated:{" "}
                {new Date(intake.updatedAt).toLocaleDateString(
                  "en-IN"
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
