
import { useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./ClientIntake.css";

const initialForm = {
  reasonForSeekingSupport: "",
  goals: "",
  relevantBackground: "",
  preferredSessionType: "",
};

export default function ClientIntake() {
  const [formData, setFormData] = useState(initialForm);
  const [status, setStatus] = useState("draft");
  const [consentGiven, setConsentGiven] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchIntake = async () => {
      try {
        const response = await axiosInstance.get(
          "/clients/my-intake"
        );

      if (response.data.intake) {
  const intake = response.data.intake;

  setStatus(intake.status || "draft");
  setConsentGiven(intake.consentGiven === true);

  if (intake.status === "submitted") {
    setFormData(initialForm);
  } else {
    setFormData({
      reasonForSeekingSupport:
        intake.reasonForSeekingSupport || "",
      goals: intake.goals || "",
      relevantBackground:
        intake.relevantBackground || "",
      preferredSessionType:
        intake.preferredSessionType || "",
    });
  }
}
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load intake form."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchIntake();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
  };

  const handleSave = async (newStatus) => {
    if (newStatus === "submitted" && !consentGiven) {
      setError("Please accept the consent statement before submitting.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await axiosInstance.put(
        "/clients/my-intake",
        {
          ...formData,
          status: newStatus,
          consentGiven,
        }
      );

     setStatus(response.data.intake.status);

if (newStatus === "submitted") {
  setFormData(initialForm);
  setConsentGiven(false);
} else {
  setConsentGiven(
    response.data.intake.consentGiven === true
  );
}

      setSuccess(
        newStatus === "submitted"
          ? "Your intake form has been submitted successfully."
          : "Your intake form has been saved as a draft."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save intake form."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading intake form...</p>;
  }

  return (
    <div className="client-intake">
      <div className="client-intake-header">
        <h1>Client Intake Form</h1>
        <p>
          Share some information to help your therapist
          understand your preferences and goals.
        </p>
      </div>

      <div className="client-intake-card">
        <div className="intake-status">
          Status:
          <span className={status}>
            {status === "submitted" ? "Submitted" : "Draft"}
          </span>
        </div>

        {error && (
          <p className="intake-error">{error}</p>
        )}

        {success && (
          <p className="intake-success">{success}</p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave("submitted");
          }}
        >
          <div className="intake-field">
            <label htmlFor="reasonForSeekingSupport">
              What would you like support with?
            </label>

            <textarea
              id="reasonForSeekingSupport"
              name="reasonForSeekingSupport"
              value={formData.reasonForSeekingSupport}
              onChange={handleChange}
              maxLength={2000}
              rows={4}
              placeholder="Share only what you feel comfortable sharing..."
            />
          </div>

          <div className="intake-field">
            <label htmlFor="goals">
              What are your goals for these sessions?
            </label>

            <textarea
              id="goals"
              name="goals"
              value={formData.goals}
              onChange={handleChange}
              maxLength={2000}
              rows={4}
              placeholder="Describe what you hope to achieve..."
            />
          </div>

          <div className="intake-field">
            <label htmlFor="relevantBackground">
              Additional background (optional)
            </label>

            <textarea
              id="relevantBackground"
              name="relevantBackground"
              value={formData.relevantBackground}
              onChange={handleChange}
              maxLength={2000}
              rows={4}
              placeholder="Any other information you would like your therapist to know..."
            />
          </div>

          <div className="intake-field">
            <label htmlFor="preferredSessionType">
              Preferred session type
            </label>

            <select
              id="preferredSessionType"
              name="preferredSessionType"
              value={formData.preferredSessionType}
              onChange={handleChange}
            >
              <option value="">Select preference</option>
              <option value="online">Online</option>
              <option value="in_person">In Person</option>
            </select>
          </div>

          <div className="intake-consent">
            <label>
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => {
                  setConsentGiven(e.target.checked);
                  setError("");
                  setSuccess("");
                }}
              />

              <span>
                I understand that the information I provide
                in this intake form will be shared with my
                assigned therapist for the purpose of
                understanding my preferences and support needs.
                I agree to submit this information.
              </span>
            </label>
          </div>

          <div className="intake-actions">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave("draft")}
            >
              Save Draft
            </button>

            <button
              type="submit"
              disabled={saving}
            >
              {saving ? "Saving..." : "Submit Intake"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
