
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import "./Therapists.css";

const FILTERS = [
  "All",
  "Anxiety",
  "Low mood",
  "Relationships",
  "Work stress",
  "Grief",
];

function TherapistAvatar({ therapist }) {
  const [imageFailed, setImageFailed] = useState(false);

  const initials = therapist.name
    ?.replace(/^Dr\.\s*/i, "")
    .split(" ")
    .map((word) => word[0])
    .join("");

  return (
    <span className="t-avatar">
      {therapist.profileImage && !imageFailed ? (
        <img
          className="t-avatar-image"
          src={therapist.profileImage}
          alt={`${therapist.name} profile`}
          onError={() => setImageFailed(true)}
        />
      ) : (
        initials
      )}
    </span>
  );
}

export default function Therapists() {
  const [therapists, setTherapists] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  // Handle appointment booking
  const handleBookAppointment = (therapistId) => {
    const bookingPath = `/client/book?therapistId=${therapistId}`;

    // If the user is not logged in
    if (!isAuthenticated || !user) {
     navigate("/sign-in", {
        state: {
          message:
            "Please log in or create an account to book an appointment.",
          redirectTo: bookingPath,
        },
      });
      return;
    }

    // Only clients can book appointments
    if (user.role !== "client") {
      navigate("/sign-in", {
        state: {
          message:
            "Please log in with a client account to book an appointment.",
          redirectTo: bookingPath,
        },
      });
      return;
    }

    // Logged-in client can book directly
    navigate(bookingPath);
  };

  useEffect(() => {
    const fetchTherapists = async () => {
      try {
        const response = await axiosInstance.get("/therapists");
        setTherapists(response.data.therapists || []);
      } catch (err) {
        console.error("Fetch therapists error:", err);
        setError("Unable to load therapists. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchTherapists();
  }, []);

  const list =
    filter === "All"
      ? therapists
      : therapists.filter((therapist) =>
          (therapist.specialization || []).some(
            (item) => item.toLowerCase() === filter.toLowerCase()
          )
        );

  return (
    <div className="therapists-page">
      <section className="page-head">
        <div className="container">
          <h1>Meet therapists who listen well.</h1>
          <p className="lead">
            Explore therapist profiles and their areas of specialization.
          </p>
        </div>
      </section>

      <section className="section therapists-section">
        <div className="container">
          <div className="filters" role="group" aria-label="Filter by focus">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter ${item === filter ? "on" : ""}`}
                aria-pressed={item === filter}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {loading && (
            <p className="therapists-status">Loading therapists...</p>
          )}

          {error && <p className="empty">{error}</p>}

          {!loading && !error && (
            <>
              <div className="t-grid">
                {list.map((therapist) => (
                  <article className="card t-card" key={therapist._id}>
                    <div className="t-top">
                      <TherapistAvatar therapist={therapist} />

                      <div className="t-heading">
                        <h3>{therapist.name}</h3>
                        <p>
                          {therapist.specialization?.join(", ") || "Therapist"}
                        </p>
                      </div>
                    </div>

                    <p className="t-meta">
                      {therapist.experience ?? 0} years of experience
                    </p>

                    <p className="t-meta">
                      {therapist.qualification || "Qualification not added"}
                    </p>

                    <div className="t-tags">
                      {(therapist.specialization || []).map((item) => (
                        <span className="chip" key={item}>
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="t-foot">
                      {therapist.slug ? (
                        <Link
                          to={`/therapist/${therapist.slug}`}
                          className="btn btn-ghost"
                        >
                          View Profile
                        </Link>
                      ) : (
                        <span className="t-unpublished">
                          Profile not published
                        </span>
                      )}

                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() =>
                          handleBookAppointment(therapist._id)
                        }
                      >
                        Book a Session
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {list.length === 0 && (
                <p className="empty">
                  No therapists match this filter yet.
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
