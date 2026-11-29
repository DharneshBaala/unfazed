import "./TherapistApplication.css";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";

export default function TherapistApplication() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [credentialsChecked, setCredentialsChecked] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await axiosInstance.get(
          `/admin/therapists/${id}`
        );

        setTherapist(response.data.therapist);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load therapist application."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplication();
  }, [id]);

  const handleApprove = async () => {
    if (!credentialsChecked) {
      setError("Please confirm that you have reviewed the credentials.");
      return;
    }

    if (!therapist?.qualification?.trim()) {
      setError("The therapist has not provided qualification details.");
      return;
    }

    try {
      setProcessing(true);
      setError("");

      await axiosInstance.put(
        `/admin/therapists/${id}/approve`,
        { credentialsChecked: true }
      );

      navigate("/admin/approved-therapists");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to approve this application."
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      setError("Please enter a reason for rejection.");
      return;
    }

    try {
      setProcessing(true);
      setError("");

      await axiosInstance.put(
        `/admin/therapists/${id}/reject`,
        { reason: rejectionReason.trim() }
      );

      navigate("/admin/therapist-requests");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reject this application."
      );
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="admin-loading">Loading application...</div>;
  }

  if (!therapist) {
    return (
      <div className="admin-application-page">
        <p>{error || "Therapist application not found."}</p>
        <button onClick={() => navigate("/admin/therapist-requests")}>
          Back to Requests
        </button>
      </div>
    );
  }

  return (
    <div className="admin-application-page">
      <button
        className="admin-back-button"
        onClick={() => navigate("/admin/therapist-requests")}
      >
        ← Back to Requests
      </button>

      <div className="admin-page-header">
        <h1>Therapist Application</h1>
        <p>Review the submitted therapist information.</p>
      </div>

      {error && (
        <div className="admin-dashboard-error">{error}</div>
      )}

      <div className="admin-application-card">
        <h2>Personal Information</h2>

        <p><strong>Name:</strong> {therapist.name}</p>
        <p><strong>Email:</strong> {therapist.email}</p>
        <p><strong>Phone:</strong> {therapist.phone || "Not provided"}</p>

        <h2>Professional Information</h2>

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
          <strong>Practice Name:</strong>{" "}
          {therapist.practiceName || "Not provided"}
        </p>

        <p>
          <strong>Bio:</strong>{" "}
          {therapist.bio || "Not provided"}
        </p>
      </div>

      <div className="admin-review-card">
        <h2>Review Decision</h2>

        <label className="admin-review-checkbox">
          <input
            type="checkbox"
            checked={credentialsChecked}
            onChange={(e) => setCredentialsChecked(e.target.checked)}
          />
          I have independently reviewed the therapist's credentials.
        </label>

        <button
          className="admin-approve-button"
          onClick={handleApprove}
          disabled={processing || !credentialsChecked}
        >
          {processing ? "Processing..." : "Approve Therapist"}
        </button>

        <div className="admin-rejection-section">
          <label htmlFor="rejectionReason">
            Reason for rejection
          </label>

          <textarea
            id="rejectionReason"
            rows="4"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Enter the reason for rejecting this application"
          />

          <button
            className="admin-reject-button"
            onClick={handleReject}
            disabled={processing || !rejectionReason.trim()}
          >
            {processing ? "Processing..." : "Reject Application"}
          </button>
        </div>
      </div>
    </div>
  );
}
