import { Link } from 'react-router-dom';
import Logo from './Logo';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>Compassionate, confidential therapy with licensed professionals across India.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <ul>
            <li><Link to="/our-care">Our Care</Link></li>
            <li><Link to="/how-it-works">How It Works</Link></li>
            <li><Link to="/therapists">Therapists</Link></li>
            <li><Link to="/pricing">Pricing</Link></li>
          </ul>
        </div>
        <div>
          <h3>Support</h3>
          <ul>
            <li><Link to="/resources">Resources</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/sign-in">Client Portal</Link></li>
          </ul>
        </div>
        <div>
          <h3>In a crisis?</h3>
          <p>Unfazed is not an emergency service. Call Tele-MANAS at <strong>14416</strong> any time, or your local emergency number.</p>
        </div>
      </div>
      <div className="container footer-base">© {new Date().getFullYear()} Unfazed. All rights reserved.</div>
    </footer>
  );
}
