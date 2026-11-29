
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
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

export default function ClientSidebar({
  active,
  unreadCount = 0,
  unreadMessageCount = 0,
  onNavigate,
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleMenuClick = (item) => {
    closeMenu();

    if (item.id === "book") {
      navigate("/client/book");
      return;
    }

    if (onNavigate) {
      onNavigate(item.id);
    } else {
      navigate(`/client/dashboard?section=${item.id}`);
    }
  };

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/sign-in");
  };

  return (
    <>
      <aside
        className={`client-sidebar ${
          isMenuOpen ? "menu-open" : ""
        }`}
      >
        <div className="client-mobile-header">
          <div className="client-brand">
            Unfazed<span>.</span>
          </div>

          <button
            type="button"
            className={`client-menu-toggle ${
              isMenuOpen ? "menu-active" : ""
            }`}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label={
              isMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={isMenuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        <nav className="client-menu">
          {MENU.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                active === item.id
                  ? "client-menu-item active"
                  : "client-menu-item"
              }
              onClick={() => handleMenuClick(item)}
            >
              <span>{item.icon}</span>

              {item.label}

              {item.id === "messages" &&
                unreadMessageCount > 0 && (
                  <span className="client-message-badge">
                    {unreadMessageCount}
                  </span>
                )}

              {item.id === "notifications" &&
                unreadCount > 0 && (
                  <span className="client-notification-badge">
                    {unreadCount}
                  </span>
                )}
            </button>
          ))}

          <button
            type="button"
            className="client-logout"
            onClick={handleLogout}
          >
            Log Out
          </button>
        </nav>
      </aside>

      {isMenuOpen && (
        <div
          className="client-sidebar-overlay"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}
    </>
  );
}
