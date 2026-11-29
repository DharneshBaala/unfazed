import { Link } from 'react-router-dom';
import './HowItWorks.css';

const STEPS = [
  ['Tell us what you need', 'Answer a short questionnaire about what you want to work on, your preferred language and when you are free. It takes about five minutes.'],
  ['Meet your matches', 'We show you therapists who fit. Read their approach, experience and fees, then choose the one who feels right.'],
  ['Book your first session', 'Pick a time and pay securely. You will get a reminder and a private link to join.'],
  ['Begin, and adjust as you go', 'Use your client portal for sessions, chat, notes and payments. If it is not a fit, switch therapists at no extra cost.'],
];

export default function HowItWorks() {
  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>Getting started takes minutes.</h1>
          <p className="lead">No referral, no waiting room and no long forms.</p>
        </div>
      </section>

      <section className="section">
        <div className="container hiw-grid">
          <ol className="timeline">
            {STEPS.map(([t, d], i) => (
              <li key={t}><span className="dot">{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></li>
            ))}
          </ol>
          <aside className="card hiw-note">
            <h3>Your privacy comes first</h3>
            <p>Sessions are private and notes are stored securely. Only you and your therapist can see what is shared.</p>
            <Link to="/faq" className="text-link">Read privacy FAQs</Link>
          </aside>
        </div>
      </section>

      <section className="cta-band hiw-cta">
        <div className="container cta-box">
          <div><h2>Take the first step today.</h2><p>It's free to see your matches.</p></div>
          <Link to="/find-therapist" className="btn btn-light">Find your therapist</Link>
        </div>
      </section>
    </>
  );
}
