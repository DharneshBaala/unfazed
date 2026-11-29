
import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import './Navbar.css';

const LINKS = [
  ['Our Care', '/our-care'],
  ['How It Works', '/how-it-works'],
  ['Therapists', '/therapists'],
  ['Pricing', '/pricing'],
  ['Resources', '/resources'],
  ['FAQ', '/faq'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  // Close menu whenever the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Handle navbar scroll style
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
      <div className="container nav-inner">
        <div onClick={closeMenu}>
          <Logo />
        </div>

        <button
          type="button"
          className={`nav-toggle ${open ? 'menu-active' : ''}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="nav-panel"
          onClick={() => setOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <div
          id="nav-panel"
          className={`nav-panel ${open ? 'is-open' : ''}`}
        >
          <nav aria-label="Main">
            <ul className="nav-links">
              {LINKS.map(([label, to]) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      isActive ? 'active' : ''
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
