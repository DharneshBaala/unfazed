
import { useState } from "react";
import "./AdminSidebar.css";
import { NavLink, useNavigate } from "react-router-dom";

export default function AdminSidebar() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to log out?"
    );

    if (!confirmLogout) {
      return;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");

    closeMenu();
    navigate("/admin/login", { replace: true });
  };

  return (
    <>
      {/* MOBILE HEADER */}
      <div className="admin-mobile-header">
       <div className="admin-mobile-brand">
  Unfazed<span>.</span>
</div>

        <button
          type="button"
          className="admin-menu-toggle"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? (
            <span className="admin-close-icon">×</span>
          ) : (
            <>
              <span></span>
              <span></span>
              <span></span>
            </>
          )}
        </button>
      </div>

      {/* MOBILE BACKDROP */}
      {isMenuOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          onClick={closeMenu}
          aria-label="Close navigation menu"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${
          isMenuOpen ? "menu-open" : ""
        }`}
      >
        <div className="admin-sidebar-brand">
          UNFAZED
          <span>ADMIN PANEL</span>
        </div>

        <nav className="admin-sidebar-nav">
          <NavLink
            to="/admin/dashboard"
            onClick={closeMenu}
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/admin/therapist-requests"
            onClick={closeMenu}
          >
            Therapist Requests
          </NavLink>

          <NavLink
            to="/admin/approved-therapists"
            onClick={closeMenu}
          >
            Approved Therapists
          </NavLink>

          <NavLink
            to="/admin/clients"
            onClick={closeMenu}
          >
            Clients
          </NavLink>

          <NavLink
            to="/admin/profile"
            onClick={closeMenu}
          >
            Profile
          </NavLink>
        </nav>

        <button
          type="button"
          className="admin-logout-button"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>
    </>
  );
}
