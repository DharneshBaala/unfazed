import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import ClientSidebar from "./ClientSidebar";
import "./BookingPage.css";

// Get today's date in local YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function BookingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const requestedTherapistId = searchParams.get("therapistId");

  const [therapists, setTherapists] = useState([]);
  const [purchasedPackages, setPurchasedPackages] = useState([]);

  const [formData, setFormData] = useState({
    therapistId: "",
    sessionDate: "",
    startTime: "",
    endTime: "",
    sessionType: "online",
    packagePurchase: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submissionLock = useRef(false);

  const [availability, setAvailability] = useState({
    status: "idle",
    message: "",
  });

  // Fetch active therapists
  useEffect(() => {
    let cancelled = false;

    const fetchTherapists = async () => {
      try {
        const response = await axiosInstance.get("/therapists");

        if (cancelled) return;

        const activeTherapists = response.data.therapists || [];

        const selectedTherapist = activeTherapists.find(
          (therapist) => therapist._id === requestedTherapistId,
        );

        const therapistsToShow = selectedTherapist
          ? [selectedTherapist]
          : activeTherapists;

        setTherapists(therapistsToShow);

        if (therapistsToShow.length > 0) {
          setFormData((prev) => ({
            ...prev,
            therapistId: therapistsToShow[0]._id,
          }));
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Fetch therapists error:", err);
          setError("Unable to load therapists. Please refresh.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchTherapists();

    return () => {
      cancelled = true;
    };
  }, [requestedTherapistId]);

  // Fetch purchased packages
  useEffect(() => {
    let cancelled = false;

    const fetchPurchasedPackages = async () => {
      try {
        const response = await axiosInstance.get("/packages/my-purchases");

        if (!cancelled) {
          setPurchasedPackages(response.data.packages || []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error(
            "Fetch purchased packages error:",
            err.response?.data || err.message,
          );

          setPurchasedPackages([]);
        }
      }
    };

    fetchPurchasedPackages();

    return () => {
      cancelled = true;
    };
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "therapistId" ? { packagePurchase: "" } : {}),
    }));

    setAvailability({
      status: "idle",
      message: "",
    });

    setError("");
    setSuccess("");
  };

  // Automatically check availability
  useEffect(() => {
    const { therapistId, sessionDate, startTime, endTime } = formData;

    if (!therapistId || !sessionDate || !startTime || !endTime) {
      setAvailability({
        status: "idle",
        message: "",
      });
      return;
    }

    if (sessionDate < getTodayDate()) {
      setAvailability({
        status: "unavailable",
        message: "Please select today or a future date.",
      });
      return;
    }

    if (startTime >= endTime) {
      setAvailability({
        status: "unavailable",
        message: "End time must be later than start time.",
      });
      return;
    }

    let cancelled = false;

    const checkAvailability = async () => {
      setAvailability({
        status: "checking",
        message: "Checking appointment availability...",
      });

      try {
        const response = await axiosInstance.get("/scheduling/availability", {
          params: {
            therapistId,
            sessionDate,
            startTime,
            endTime,
          },
        });

        if (cancelled) return;

        setAvailability({
          status: response.data.available ? "available" : "unavailable",
          message:
            response.data.message ||
            (response.data.available
              ? "This time slot is available."
              : "This time slot is unavailable."),
        });
      } catch (err) {
        if (cancelled) return;

        console.error(
          "Availability check error:",
          err.response?.data || err.message,
        );

        setAvailability({
          status: "error",
          message:
            err.response?.data?.message ||
            "Unable to check availability. Please try again.",
        });
      }
    };

    checkAvailability();

    return () => {
      cancelled = true;
    };
  }, [
    formData.therapistId,
    formData.sessionDate,
    formData.startTime,
    formData.endTime,
  ]);

  // Submit appointment
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submissionLock.current) return;

    setError("");
    setSuccess("");

    if (
      !formData.therapistId ||
      !formData.sessionDate ||
      !formData.startTime ||
      !formData.endTime
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (formData.sessionDate < getTodayDate()) {
      setError("Please select today or a future date.");
      return;
    }

    if (formData.startTime >= formData.endTime) {
      setError("End time must be later than start time.");
      return;
    }

    if (availability.status === "checking") {
      setError("Please wait while we check availability.");
      return;
    }

    if (availability.status !== "available") {
      setError(
        availability.message ||
          "Please select and verify an available time slot.",
      );
      return;
    }

    try {
      submissionLock.current = true;
      setSubmitting(true);

      const response = await axiosInstance.post("/scheduling", formData);

      setSuccess(response.data.message || "Appointment booked successfully!");

      // Navigate after successful booking
      setTimeout(() => {
        navigate("/client/dashboard?section=appointments");
      }, 1500);
    } catch (err) {
      console.error("Booking error:", err.response?.data || err.message);

      setError(
        err.response?.data?.message ||
          "Unable to book appointment. Please try again.",
      );

      // Recheck availability after a booking failure
      setAvailability({
        status: "idle",
        message: "",
      });
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="client-portal">
        <ClientSidebar active="book" />

        <main className="client-main">
          <p className="booking-loading">Loading booking page...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="client-portal">
      <ClientSidebar active="book" />

      <main className="client-main">
        <section className="booking-page">
          <div className="booking-container">
            <h1>Book an Appointment</h1>

            <p className="booking-subtitle">
              Choose a therapist and select your preferred session time.
            </p>

            {error && (
              <div className="booking-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="booking-success" role="status">
                {success}
              </div>
            )}

            {therapists.length === 0 ? (
              <p>No active therapists are currently available.</p>
            ) : (
              <form onSubmit={handleSubmit}>
                <label htmlFor="therapistId">Select Therapist</label>

                <select
                  id="therapistId"
                  name="therapistId"
                  value={formData.therapistId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a therapist</option>

                  {therapists.map((therapist) => (
                    <option key={therapist._id} value={therapist._id}>
                      {therapist.name} - {therapist.specialization?.join(", ")}
                    </option>
                  ))}
                </select>

                <label htmlFor="sessionDate">Appointment Date</label>

                <input
                  type="date"
                  id="sessionDate"
                  name="sessionDate"
                  min={getTodayDate()}
                  value={formData.sessionDate}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="startTime">Start Time</label>

                <input
                  type="time"
                  id="startTime"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                  required
                />

                <label htmlFor="endTime">End Time</label>

                <input
                  type="time"
                  id="endTime"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                  required
                />

                {availability.status !== "idle" && (
                  <div
                    className={`booking-availability ${availability.status}`}
                    role="status"
                  >
                    {availability.message}
                  </div>
                )}

                <label htmlFor="packagePurchase">
                  Select Purchased Package (Optional)
                </label>

                <select
                  id="packagePurchase"
                  name="packagePurchase"
                  value={formData.packagePurchase}
                  onChange={handleChange}
                >
                  <option value="">Book Without a Package</option>

                  {purchasedPackages
                    .filter(
                      (item) =>
                        String(item.therapist) === String(formData.therapistId),
                    )
                    .map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.package?.name} -{" "}
                        {item.sessionsTotal - item.sessionsUsed} sessions
                        remaining
                      </option>
                    ))}
                </select>

                <label htmlFor="sessionType">Session Type</label>

                <select
                  id="sessionType"
                  name="sessionType"
                  value={formData.sessionType}
                  onChange={handleChange}
                >
                  <option value="online">Online</option>
                  <option value="in-person">In-person</option>
                </select>

                <button type="submit" disabled={submitting}>
                  {submitting
                    ? "Booking..."
                    : availability.status === "checking"
                      ? "Checking Availability..."
                      : "Confirm Booking"}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
