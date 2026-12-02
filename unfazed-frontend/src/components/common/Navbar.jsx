
import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import Logo from "./Logo";
import "./Navbar.css";

const LINKS = [
  ["Our Care", "/our-care"],
  ["How It Works", "/how-it-works"],
  ["Therapists", "/therapists"],
  ["Pricing", "/pricing"],
  ["Resources", "/resources"],
  ["FAQ", "/faq"],
];

export default function Navbar() {
  const [openLocationKey, setOpenLocationKey] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();

  // Menu is open only for the location where it was opened
  const isOpen = openLocationKey === location.key;

  // Handle navbar scroll style
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => {
    setOpenLocationKey(null);
  };

  const toggleMenu = () => {
    setOpenLocationKey(isOpen ? null : location.key);
  };

  return (
    <header className={`nav ${scrolled ? "nav-scrolled" : ""}`}>
      <div className="container nav-inner">
        <div onClick={closeMenu}>
          <Logo />
        </div>

        <button
          type="button"
          className={`nav-toggle ${isOpen ? "menu-active" : ""}`}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          aria-controls="nav-panel"
          onClick={toggleMenu}
        >
          <span />
          <span />
          <span />
        </button>

        <div
          id="nav-panel"
          className={`nav-panel ${isOpen ? "is-open" : ""}`}
        >
          <nav aria-label="Main">
            <ul className="nav-links">
              {LINKS.map(([label, to]) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      isActive ? "active" : ""
                    }
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            <Link
              to="/sign-in"
              className="nav-signin"
              onClick={closeMenu}
            >
              Sign In
            </Link>

            <Link
              to="/find-therapist"
              className="btn btn-primary"
              onClick={closeMenu}
            >
              Find Your Therapist
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
