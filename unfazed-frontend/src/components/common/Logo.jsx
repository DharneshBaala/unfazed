
import { Link } from 'react-router-dom';
import './Logo.css';

export default function Logo({ light = false }) {
  return (
    <Link
      to="/"
      className={`logo ${light ? 'logo-light' : ''}`}
      aria-label="Unfazed home"
    >
      <svg
        width="44"
        height="44"
        viewBox="0 0 34 34"
        aria-hidden="true"
      >
        <rect
          width="34"
          height="34"
          rx="11"
          fill="#2563EB"
        />
        <path
          d="M7 19c3.2-7 6.6-7 10 0s6.8 7 10 0"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      <span>Unfazed</span>
    </Link>
  );
}
