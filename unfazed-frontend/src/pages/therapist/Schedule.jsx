import { useCallback, useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Schedule.css";

export default function Schedule() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [rescheduleId, setRescheduleId] = useState("");
  const [rescheduleData, setRescheduleData] = useState({
    sessionDate: "",
    startTime: "",
    endTime: "",
  });

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get(
        "/scheduling/therapist-sessions",
      );

      setSessions(response.data.sessions || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load appointments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
  let cancelled = false;

  const loadSessions = async () => {
    try {
      const response = await axiosInstance.get(
        "/scheduling/therapist-sessions"
      );

      if (!cancelled) {
        setSessions(response.data.sessions || []);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err.response?.data?.message || "Unable to load appointments."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadSessions();

  return () => {
    cancelled = true;
  };
}, []);

  const handleConfirm = async (sessionId) => {
    try {
      setActionLoading(sessionId);

      const response = await axiosInstance.patch(
        `/scheduling/${sessionId}/confirm`,
      );

      alert(response.data.message || "Appointment confirmed.");
      await fetchSessions();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to confirm appointment.");
    } finally {
      setActionLoading("");
    }
  };

  const handleComplete = async (sessionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to mark this appointment as completed?",
    );

    if (!confirmed) return;

    try {
      setActionLoading(sessionId);

      const response = await axiosInstance.patch(
        `/scheduling/${sessionId}/complete`,
      );

      alert(response.data.message || "Appointment completed.");
      await fetchSessions();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to complete appointment.");
    } finally {
      setActionLoading("");
    }
  };

  const handleCancel = async (sessionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmed) return;

    try {
      setActionLoading(sessionId);

      const response = await axiosInstance.patch(
        `/scheduling/${sessionId}/cancel`,
        {
          cancellationReason: "Cancelled by therapist",
        },
      );

      alert(response.data.message || "Appointment cancelled.");
      await fetchSessions();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to cancel appointment.");
    } finally {
      setActionLoading("");
    }
  };

  const openReschedule = (session) => {
    setRescheduleId(session._id);

    setRescheduleData({
      sessionDate: new Date(session.sessionDate).toISOString().slice(0, 10),
      startTime: session.startTime,
      endTime: session.endTime,
    });
  };

  const handleReschedule = async (event, sessionId) => {
    event.preventDefault();

    if (
      !rescheduleData.sessionDate ||
      !rescheduleData.startTime ||
      !rescheduleData.endTime
    ) {
      alert("Please fill in all reschedule fields.");
      return;
    }

    if (rescheduleData.endTime <= rescheduleData.startTime) {
      alert("End time must be later than start time.");
      return;
    }

    try {
      setActionLoading(sessionId);

      const response = await axiosInstance.patch(
        `/scheduling/${sessionId}/reschedule`,
        rescheduleData,
      );

      alert(response.data.message || "Appointment rescheduled.");
      setRescheduleId("");
      await fetchSessions();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to reschedule appointment.");
    } finally {
      setActionLoading("");
    }
  };

  const handleRescheduleChange = (event) => {
    const { name, value } = event.target;

    setRescheduleData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const canManage = (status) =>
    ["pending", "confirmed", "rescheduled"].includes(status);

  return (
    <div className="therapist-schedule">
      <div className="schedule-header">
        <div>
          <h1>My Schedule</h1>
          <p>View and manage your appointments.</p>
        </div>

        <div className="schedule-header-actions">
          <span className="schedule-count">{sessions.length} Sessions</span>

          <button
            type="button"
            className="schedule-refresh-button"
            onClick={fetchSessions}
            disabled={loading}
          >
            Refresh
          </button>
        </div>
      </div>

      {error && <p className="schedule-error">{error}</p>}

      {loading ? (
        <p>Loading appointments...</p>
      ) : sessions.length === 0 ? (
        <div className="schedule-empty">
          <h2>No Appointments Yet</h2>
          <p>Your scheduled client appointments will appear here.</p>
        </div>
      ) : (
        <div className="schedule-list">
          {sessions.map((session) => (
            <div className="schedule-card" key={session._id}>
              <div className="schedule-card-header">
                <h2>{session.client?.name || "Unknown Client"}</h2>

                <span className={`schedule-status ${session.status}`}>
                  {session.status}
                </span>
              </div>

              <div className="schedule-details">
                <p>
                  <strong>Date:</strong>{" "}
                  {new Date(session.sessionDate).toLocaleDateString("en-IN")}
                </p>

                <p>
                  <strong>Time:</strong> {session.startTime} - {session.endTime}
                </p>

                <p>
                  <strong>Session Type:</strong> {session.sessionType}
                </p>

                <p>
                  <strong>Email:</strong>{" "}
                  {session.client?.email || "Not available"}
                </p>
              </div>

              {canManage(session.status) && (
                <div className="schedule-actions">
                  {session.status === "pending" && (
                    <button
                      type="button"
                      className="schedule-confirm-button"
                      onClick={() => handleConfirm(session._id)}
                      disabled={actionLoading === session._id}
                    >
                      Confirm Appointment
                    </button>
                  )}

                  {["confirmed", "rescheduled"].includes(session.status) && (
                    <button
                      type="button"
                      className="schedule-confirm-button"
                      onClick={() => handleComplete(session._id)}
                      disabled={actionLoading === session._id}
                    >
                      Complete Appointment
                    </button>
                  )}

                  <button
                    type="button"
                    className="schedule-reschedule-button"
                    onClick={() => openReschedule(session)}
                    disabled={actionLoading === session._id}
                  >
                    Reschedule
                  </button>

                  <button
                    type="button"
                    className="schedule-cancel-button"
                    onClick={() => handleCancel(session._id)}
                    disabled={actionLoading === session._id}
                  >
                    Cancel Appointment
                  </button>
                </div>
              )}

              {rescheduleId === session._id && (
                <form
                  className="schedule-reschedule-form"
                  onSubmit={(event) => handleReschedule(event, session._id)}
                >
                  <h3>Reschedule Appointment</h3>

                  <label htmlFor={`date-${session._id}`}>New Date</label>
                  <input
                    id={`date-${session._id}`}
                    type="date"
                    name="sessionDate"
                    value={rescheduleData.sessionDate}
                    onChange={handleRescheduleChange}
                    required
                  />

                  <label htmlFor={`start-${session._id}`}>Start Time</label>
                  <input
                    id={`start-${session._id}`}
                    type="time"
                    name="startTime"
                    value={rescheduleData.startTime}
                    onChange={handleRescheduleChange}
                    required
                  />

                  <label htmlFor={`end-${session._id}`}>End Time</label>
                  <input
                    id={`end-${session._id}`}
                    type="time"
                    name="endTime"
                    value={rescheduleData.endTime}
                    onChange={handleRescheduleChange}
                    required
                  />

                  <div className="schedule-reschedule-actions">
                    <button
                      type="submit"
                      className="schedule-confirm-button"
                      disabled={actionLoading === session._id}
                    >
                      {actionLoading === session._id
                        ? "Saving..."
                        : "Save New Schedule"}
                    </button>

                    <button
                      type="button"
                      className="schedule-close-button"
                      onClick={() => setRescheduleId("")}
                      disabled={actionLoading === session._id}
                    >
                      Close
                    </button>
                  </div>
                </form>
              )}

              {!canManage(session.status) && (
                <p className="schedule-final-label">
                  This appointment is {session.status}.
                </p>
              )}

              {actionLoading === session._id && (
                <p className="schedule-loading">Processing appointment...</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
