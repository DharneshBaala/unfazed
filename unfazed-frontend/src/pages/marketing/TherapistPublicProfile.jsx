
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import "./TherapistPublicProfile.css";

export default function TherapistPublicProfile() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [therapist, setTherapist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get(
          `/therapists/${slug}`
        );

        setTherapist(response.data.therapist);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load therapist profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [slug]);

  const handleBooking = () => {
    if (!therapist) return;

    navigate(
      `/client/book?therapistId=${therapist._id}`
    );
  };

  const handleClientRegister = () => {
  if (!therapist) return;

  navigate(
    `/register?therapistId=${therapist._id}`
  );
};

  if (loading) {
    return (
      <div className="public-profile-message">
        Loading therapist profile...
      </div>
    );
  }

  if (error || !therapist) {
    return (
      <div className="public-profile-message">
        <h2>Profile unavailable</h2>
        <p>{error || "Therapist profile not found."}</p>
        <button onClick={() => navigate("/therapists")}>
          Browse Therapists
        </button>
      </div>
    );
  }

  const initials = therapist.name
    ?.replace(/^Dr\.\s*/i, "")
    .split(" ")
    .map((word) => word[0])
    .join("");

  return (
    <section className="public-profile-page">
      <div className="public-profile-container">

        <div className="public-profile-card">

          <div className="public-profile-header">

            {therapist.profileImage ? (
              <img
                src={therapist.profileImage}
                alt={therapist.name}
                className="public-profile-image"
              />
            ) : (
              <div className="public-profile-avatar">
                {initials}
              </div>
            )}

            <div className="public-profile-heading">
              <h1>{therapist.name}</h1>

              {therapist.practiceName && (
                <p>{therapist.practiceName}</p>
              )}

              <span className="public-profile-experience">
                {therapist.experience} years of experience
              </span>
            </div>

          </div>

          <div className="public-profile-section">
            <h2>About the Therapist</h2>
            <p>
              {therapist.bio ||
                "Professional introduction not available yet."}
            </p>
          </div>

          <div className="public-profile-section">
            <h2>Specializations</h2>

            <div className="public-profile-tags">
              {therapist.specialization?.length > 0 ? (
                therapist.specialization.map((item) => (
                  <span key={item}>{item}</span>
                ))
              ) : (
                <p>No specializations added yet.</p>
              )}
            </div>
          </div>

          <div className="public-profile-section">
            <h2>Qualifications</h2>
            <p>
              {therapist.qualification ||
                "Qualification information not available."}
            </p>
          </div>

          <div className="public-profile-booking">
            <h2>Ready to book a session?</h2>

            <p>
              Choose your preferred date and time to request
              an appointment with this therapist.
            </p>

            <button onClick={handleBooking}>
              Book an Appointment
            </button>
            <button onClick={handleClientRegister}>
  Register as a Client
</button>
          </div>

        </div>

      </div>
    </section>
  );
}
