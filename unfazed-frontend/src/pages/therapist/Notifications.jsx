
import { useCallback, useEffect, useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Notifications.css";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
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
      if (cancelled) return;

      setError(
        error.response?.data?.message ||
          "Unable to load notifications."
      );
    })
    .finally(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

  return () => {
    cancelled = true;
  };
}, []);

  const handleMarkAsRead = async (notificationId) => {
    try {
      await axiosInstance.patch(
        `/notifications/${notificationId}/read`
      );

      await fetchNotifications();
    } catch{
      setError("Unable to mark notification as read.");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await axiosInstance.patch("/notifications/read-all");

      await fetchNotifications();
    } catch{
      setError("Unable to mark notifications as read.");
    }
  };

  return (
    <div className="therapist-notifications">
      <div className="therapist-notifications-header">
        <div>
          <h1>Notifications</h1>
          <p>
            You have {unreadCount} unread notifications.
          </p>
        </div>

        <button
          onClick={handleMarkAllAsRead}
          disabled={unreadCount === 0 || loading}
        >
          Mark all as read
        </button>
      </div>

      {error && <p className="notification-error">{error}</p>}

      {loading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <div className="notification-empty">
          <h3>No notifications yet</h3>
          <p>New appointment updates will appear here.</p>
        </div>
      ) : (
        <div className="therapist-notification-list">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`therapist-notification-card ${
                notification.isRead ? "read" : "unread"
              }`}
            >
              <h3>{notification.title}</h3>
              <p>{notification.message}</p>

              <small>
                {new Date(
                  notification.createdAt
                ).toLocaleString()}
              </small>

              {!notification.isRead && (
                <button
                  onClick={() =>
                    handleMarkAsRead(notification._id)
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
  );
}
