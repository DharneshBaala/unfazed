import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import axiosInstance from "../../api/axiosInstance";
import { createSocketConnection } from "../../socket";
import ClientMessages from "./ClientMessages";
import ClientNotes from "./ClientNotes.jsx";
import Payment from "./Payment.jsx";
import ClientProfile from "./ClientProfile.jsx";
import ClientIntake from "./ClientIntake";
import ClientPackages from "./ClientPackages";
import ClientSidebar from "./ClientSidebar";

import "./ClientPortal.css";

const MENU = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "appointments", label: "My Appointments", icon: "▣" },
  { id: "book", label: "Book Appointment", icon: "+" },
  { id: "therapist", label: "My Therapist", icon: "♡" },
  { id: "messages", label: "Messages", icon: "✉" },
  { id: "notifications", label: "Notifications", icon: "🔔" },
  { id: "notes", label: "My Notes", icon: "▤" },
  { id: "payments", label: "Payments", icon: "₹" },
  { id: "packages", label: "Packages", icon: "▣" },
  { id: "intake", label: "My Intake", icon: "▤" },
  { id: "profile", label: "My Profile", icon: "◎" },
];

export default function ClientPortal() {
  const { user, token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const isFirstLogin = location.state?.isFirstLogin === true;

  const active = searchParams.get("section") || "overview";

  const handleSectionChange = (section) => {
    setSearchParams({ section }, { replace: true });
  };

  const [sessions, setSessions] = useState([]);
  const [messageCount, setMessageCount] = useState(null);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [therapist, setTherapist] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(true);

  const [therapistLoading, setTherapistLoading] = useState(false);
  const [therapistError, setTherapistError] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // Fetch appointments
  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/scheduling/my-sessions");

      setSessions(response.data.sessions || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your appointments.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

 useEffect(() => {
  let cancelled = false;

  axiosInstance
    .get("/scheduling/my-sessions")
    .then((response) => {
      if (cancelled) return;

      setSessions(response.data.sessions || []);
      setError("");
    })
    .catch((err) => {
      if (cancelled) return;

      setError(
        err.response?.data?.message || "Unable to load your appointments."
      );
    })
    .finally(() => {
      if (!cancelled) setLoading(false);
    });

  return () => {
    cancelled = true;
  };
}, []);

  // Cancel client's own appointment
  const handleCancelSession = async (sessionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(sessionId);

      const response = await axiosInstance.patch(
        `/scheduling/my-sessions/${sessionId}/cancel`,
        {
          cancellationReason: "Cancelled by client",
        },
      );

      window.alert(
        response.data.message || "Appointment cancelled successfully.",
      );

      await fetchSessions();
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Unable to cancel appointment. Please try again.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  // Fetch therapist
  useEffect(() => {
    const fetchTherapist = async () => {
      try {
        setTherapistLoading(true);
        setTherapistError("");

        const response = await axiosInstance.get("/clients/my-therapist");

        setTherapist(response.data.therapist);
      } catch (err) {
        setTherapistError(
          err.response?.data?.message || "Unable to load therapist details.",
        );
      } finally {
        setTherapistLoading(false);
      }
    };

    fetchTherapist();
  }, []);

  // Fetch message count
  useEffect(() => {
    const fetchMessageCount = async () => {
      try {
        const response = await axiosInstance.get("/messages/conversation");

        setMessageCount(response.data.messages?.length || 0);
      } catch (err) {
        console.error("Unable to fetch message count:", err);
        setMessageCount(null);
      }
    };

    fetchMessageCount();
  }, []);

  // Fetch unread message count
const fetchUnreadMessageCount = useCallback(async () => {
  try {
    const response = await axiosInstance.get("/messages/unread-count");

    setUnreadMessageCount(response.data.unreadCount || 0);
  } catch (error) {
    console.error("Unable to fetch unread message count:", error);
  }
}, []);

// Listen for new messages while anywhere in the client portal
useEffect(() => {
  if (!token) return;

  const socket = createSocketConnection(token);

  if (!socket) return;

  const handleNewMessage = () => {
    fetchUnreadMessageCount();
  };

  socket.on("new-message", handleNewMessage);

  return () => {
    socket.off("new-message", handleNewMessage);
    socket.disconnect();
  };
}, [token, fetchUnreadMessageCount]);

useEffect(() => {
  let cancelled = false;

  axiosInstance
    .get("/messages/unread-count")
    .then((response) => {
      if (!cancelled) {
        setUnreadMessageCount(response.data.unreadCount || 0);
      }
    })
    .catch((error) => {
      if (!cancelled) {
        console.error("Unable to fetch unread message count:", error);
      }
    });

  return () => {
    cancelled = true;
  };
}, []);

  // Fetch client notifications
  const fetchNotifications = useCallback(async () => {
    try {
      setNotificationLoading(true);

      const response = await axiosInstance.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Unable to fetch notifications:", error);
    } finally {
      setNotificationLoading(false);
    }
  }, []);

 useEffect(() => {
  let cancelled = false;

  axiosInstance
    .get("/notifications")
    .then((response) => {
      if (cancelled) return;

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    })
    .catch((error) => {
      if (!cancelled) {
        console.error("Unable to fetch notifications:", error);
      }
    })
    .finally(() => {
      if (!cancelled) setNotificationLoading(false);
    });

  return () => {
    cancelled = true;
  };
}, []);

  // Mark an individual notification as read
  const handleMarkNotificationRead = async (notificationId) => {
    try {
      await axiosInstance.patch(`/notifications/${notificationId}/read`);

      await fetchNotifications();
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }
  };

  // Mark all notifications as read
  const handleMarkAllNotificationsRead = async () => {
    try {
      await axiosInstance.patch("/notifications/read-all");

      await fetchNotifications();
    } catch (error) {
      console.error("Unable to mark all notifications as read:", error);
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingSessions = sessions.filter((session) => {
    const sessionDate = new Date(session.sessionDate);

    return (
      sessionDate >= today &&
      !["cancelled", "completed"].includes(session.status)
    );
  });

  const pastSessions = sessions.filter((session) => {
    const sessionDate = new Date(session.sessionDate);

    return (
      sessionDate < today || ["completed", "cancelled"].includes(session.status)
    );
  });

  const activeItem = MENU.find((item) => item.id === active);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Render appointment card
  const renderSession = (session) => (
    <article className="client-stat-card" key={session._id}>
      <span>{session.therapist?.name || "Therapist"}</span>

      <h3>{formatDate(session.sessionDate)}</h3>

      <p>
        Time: {session.startTime} – {session.endTime}
      </p>

      <p>Type: {session.sessionType}</p>

      <p>
        Status: <strong>{session.status}</strong>
      </p>

      {session.sessionType === "online" && session.meetingLink && (
        <p>
          <a href={session.meetingLink} target="_blank" rel="noreferrer">
            Meeting link
          </a>
        </p>
      )}

      {session.sessionType === "in-person" && session.location && (
        <p>Location: {session.location}</p>
      )}

      {["pending", "confirmed", "rescheduled"].includes(session.status) && (
        <button
          type="button"
          className="client-cancel-button"
          onClick={() => handleCancelSession(session._id)}
          disabled={cancellingId === session._id}
        >
          {cancellingId === session._id
            ? "Cancelling..."
            : "Cancel Appointment"}
        </button>
      )}

      {session.status === "cancelled" && (
        <p className="client-cancelled-label">Appointment Cancelled</p>
      )}
    </article>
  );

  return (
    <div className="client-portal">
      <ClientSidebar
  active={active}
  unreadCount={unreadCount}
  unreadMessageCount={unreadMessageCount}
  onNavigate={handleSectionChange}
/>

      <main className="client-main">
        <header className="client-header">
          <div>
            <p className="client-header-label">CLIENT PORTAL</p>
            <h2>{activeItem?.label}</h2>
          </div>

          <button
            type="button"
            className="client-user"
            onClick={() => handleSectionChange("profile")}
            aria-label="Go to My Profile"
          >
            <div className="client-avatar">
              {(user?.name || "C").charAt(0).toUpperCase()}
            </div>

            <span>{user?.name || "Client"}</span>
          </button>
        </header>

        {/* Overview */}
        {active === "overview" && (
          <section className="client-content">
            <div className="client-welcome">
              <p>YOUR WELLNESS JOURNEY</p>

              <h1>
                {isFirstLogin ? "Welcome" : "Welcome back"},{" "}
                {user?.name || "Client"}.
              </h1>

              <p>Your personal space to manage your therapy journey.</p>
            </div>

            <div className="client-stats">
              <article className="client-stat-card">
                <span>Upcoming Sessions</span>
                <h2>{loading ? "..." : upcomingSessions.length}</h2>
                <p>Your scheduled appointments</p>
              </article>

              <article className="client-stat-card">
                <span>My Therapist</span>
                <h2>
                  {therapistLoading
                    ? "Loading..."
                    : therapist?.name || "Not assigned"}
                </h2>
                <p>Your therapist details</p>
              </article>

              <article className="client-stat-card">
                <span>Messages</span>
                <h2>{messageCount === null ? "..." : messageCount}</h2>
                <p>Total messages</p>
              </article>
            </div>

            <section className="client-next-session">
              <div>
                <p className="client-section-label">YOUR NEXT STEP</p>

                <h2>Make time for yourself.</h2>

                <p>
                  Explore your appointments and manage your therapy journey.
                </p>
              </div>

              <button onClick={() => handleSectionChange("appointments")}>
                View Appointments →
              </button>
            </section>

            <h2 className="client-section-heading">Quick Access</h2>

            <div className="client-quick-links">
              {MENU.filter(
                (item) => item.id !== "overview" && item.id !== "book",
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSectionChange(item.id)}
                >
                  <span>{item.icon}</span>
                  <strong>{item.label}</strong>
                  <small>Explore →</small>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Appointments */}
        {active === "appointments" && (
          <section className="client-content">
            <div className="client-welcome">
              <p>YOUR SCHEDULE</p>
              <h1>My Appointments</h1>

              <p>View your upcoming and previous therapy sessions.</p>
            </div>

            <div className="client-appointment-actions">
              <button
                className="client-book-button"
                onClick={() => navigate("/client/book")}
              >
                + Book Another Appointment
              </button>

              <button
                className="client-refresh-button"
                onClick={fetchSessions}
                disabled={loading}
              >
                {loading ? "Refreshing..." : "↻ Refresh Appointments"}
              </button>
            </div>

            {loading && <p>Loading your appointments...</p>}

            {error && <p className="client-error">{error}</p>}

            {!loading && !error && (
              <>
                <h2 className="client-section-heading">
                  Upcoming Appointments
                </h2>

                <div className="client-stats">
                  {upcomingSessions.length > 0 ? (
                    upcomingSessions.map(renderSession)
                  ) : (
                    <p>No upcoming appointments found.</p>
                  )}
                </div>

                <h2 className="client-section-heading">Past Appointments</h2>

                <div className="client-stats">
                  {pastSessions.length > 0 ? (
                    pastSessions.map(renderSession)
                  ) : (
                    <p>No past appointments found.</p>
                  )}
                </div>
              </>
            )}
          </section>
        )}

        {/* Notifications Section */}
        {active === "notifications" && (
          <div className="client-notifications">
            <div className="section-header">
              <h2>Notifications</h2>

              <button
                onClick={handleMarkAllNotificationsRead}
                disabled={unreadCount === 0 || notificationLoading}
              >
                Mark all as read
              </button>
            </div>

            {notificationLoading ? (
              <p>Loading notifications...</p>
            ) : notifications.length === 0 ? (
              <p>No notifications yet.</p>
            ) : (
              <div className="notification-list">
                {notifications.map((notification) => (
                  <div
                    key={notification._id}
                    className={`notification-card ${
                      notification.isRead ? "read" : "unread"
                    }`}
                  >
                    <h3>{notification.title}</h3>

                    <p>{notification.message}</p>

                    <small>
                      {new Date(notification.createdAt).toLocaleString()}
                    </small>

                    {!notification.isRead && (
                      <button
                        onClick={() =>
                          handleMarkNotificationRead(notification._id)
                        }
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Therapist */}
        {active === "therapist" && (
          <section className="client-content">
            <div className="client-welcome">
              <p>YOUR CARE TEAM</p>
              <h1>My Therapist</h1>

              <p>Get to know the professional supporting your journey.</p>
            </div>

            {therapistLoading && <p>Loading therapist details...</p>}

            {therapistError && <p className="client-error">{therapistError}</p>}
            {!therapistLoading && !therapistError && therapist && (
  <article className="client-stat-card">
    {therapist.profileImage && (
      <img
        src={therapist.profileImage}
        alt={therapist.name}
        style={{
          width: "110px",
          height: "110px",
          borderRadius: "50%",
          objectFit: "cover",
        }}
      />
    )}

    <h2>{therapist.name}</h2>

    <p>
      {therapist.specialization?.join(" • ") ||
        "Specialization not provided"}
    </p>

    <p>
      <strong>Email:</strong>{" "}
      {therapist.email || "Not provided"}
    </p>

    <p>
      <strong>Contact:</strong>{" "}
      {therapist.phone || "Not provided"}
    </p>

    <p>
      <strong>Qualification:</strong>{" "}
      {therapist.qualification || "Not provided"}
    </p>

    <p>
      <strong>Experience:</strong>{" "}
      {therapist.experience ?? "Not provided"}
      {therapist.experience != null ? " years" : ""}
    </p>

    <p>
      <strong>Practice:</strong>{" "}
      {therapist.practiceName || "Not provided"}
    </p>

    <p>{therapist.bio || "No biography available yet."}</p>
  </article>
)}

            {!therapistLoading && !therapistError && !therapist && (
              <p>No therapist profile is currently available.</p>
            )}
          </section>
        )}

        {/* Other sections */}
       {active === "messages" && (
  <ClientMessages
    onUnreadCountChange={fetchUnreadMessageCount}
  />
)}


        {active === "notes" && <ClientNotes />}

        {active === "payments" && <Payment />}

        {active === "packages" && <ClientPackages />}

        {active === "profile" && <ClientProfile />}

        {active === "intake" && <ClientIntake />}
      </main>
    </div>
  );
}
