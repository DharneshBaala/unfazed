
import { useCallback, useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";
import { createSocketConnection } from "../../socket";
import "./TherapistSidebar.css";

const menuItems = [
  { label: "Dashboard", path: "/therapist/dashboard" },
  { label: "Analytics", path: "/therapist/analytics" },
  { label: "Clients", path: "/therapist/clients" },
  { label: "Client Intake", path: "/therapist/intake" },
  { label: "Schedule", path: "/therapist/schedule" },
  { label: "Messages", path: "/therapist/messages" },
  { label: "Notifications", path: "/therapist/notifications" },
  { label: "Notes", path: "/therapist/notes" },
  { label: "Payments", path: "/therapist/payments" },
  { label: "Packages", path: "/therapist/packages" },
  { label: "Subscription", path: "/therapist/subscription" },
  { label: "Profile Settings", path: "/therapist/profile" },
];

export default function TherapistSidebar() {
  const { logout, token } = useAuth();
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  // Fetch unread notification count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/notifications");
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Unable to fetch unread notifications:", error);
    }
  }, []);

  // Fetch unread message count
  const fetchUnreadMessageCount = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/messages/unread-count");
      setUnreadMessageCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Unable to fetch unread messages:", error);
    }
  }, []);

  useEffect(() => {
    fetchUnreadCount();
    fetchUnreadMessageCount();
  }, [fetchUnreadCount, fetchUnreadMessageCount]);

  // Listen for new messages in real time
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
  const handleUnreadMessagesUpdated = () => {
    fetchUnreadMessageCount();
  };

  window.addEventListener(
    "unread-messages-updated",
    handleUnreadMessagesUpdated
  );

  return () => {
    window.removeEventListener(
      "unread-messages-updated",
      handleUnreadMessagesUpdated
    );
  };
}, [fetchUnreadMessageCount]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/sign-in", { replace: true });
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <div className="therapist-mobile-header">
        <div className="therapist-mobile-logo">
          <h2>Unfazed</h2>
          <p>Therapist Portal</p>
        </div>

        <button
          type="button"
          className={`therapist-menu-toggle ${
            menuOpen ? "menu-active" : ""
          }`}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <aside
        className={`therapist-sidebar ${
          menuOpen ? "menu-open" : ""
        }`}
      >
        <div className="therapist-sidebar-logo">
          <h2>Unfazed</h2>
          <p>Therapist Portal</p>
        </div>

        <nav className="therapist-sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMenu}
              className={({ isActive }) =>
                isActive
                  ? "therapist-nav-link active"
                  : "therapist-nav-link"
              }
            >
              <span className="therapist-nav-label">
                {item.label}
              </span>

              {item.label === "Messages" &&
                unreadMessageCount > 0 && (
                  <span className="therapist-message-badge">
                    {unreadMessageCount}
                  </span>
                )}

              {item.label === "Notifications" && unreadCount > 0 && (
                <span className="therapist-notification-badge">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="therapist-sidebar-footer">
          <button
            type="button"
            className="therapist-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="therapist-sidebar-overlay"
          onClick={closeMenu}
        />
      )}
    </>
  );
}

