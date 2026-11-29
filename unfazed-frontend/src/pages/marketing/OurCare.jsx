import { Link } from 'react-router-dom';
import './OurCare.css';

const AREAS = [
  ['Anxiety and panic', 'Racing thoughts, constant worry, panic or fear of social situations.'],
  ['Depression and low mood', 'Persistent sadness, low energy or losing interest in things you enjoyed.'],
  ['Relationships and family', 'Communication, conflict, breakups and family expectations.'],
  ['Work stress and burnout', 'Pressure, perfectionism, career change and work-life balance.'],
  ['Grief and life transitions', 'Loss, moving cities, becoming a parent or starting over.'],
  ['Sleep and habits', 'Insomnia, overthinking at night and building healthier routines.'],
  ['Self-esteem', 'Quiet the inner critic and build steadier confidence.'],
  ['Students and young adults', 'Exam pressure, identity and life after college.'],
];

const FORMATS = [
  ['Video sessions', 'Face-to-face from your phone or laptop. The closest thing to being in the room.'],
  ['Audio calls', 'Voice only, for when you would rather not be on camera.'],
  ['Secure chat', 'Message your therapist between sessions for gentle check-ins.'],
];

const APPROACHES = ['Cognitive behavioural therapy (CBT)', 'Mindfulness-based therapy', 'Solution-focused therapy', 'Acceptance and commitment therapy', 'Couples and family therapy'];

export default function OurCare() {
  return (
    <>
      <section className="page-head">
        <div className="container">
          <h1>Care that fits your life, not the other way round.</h1>
          <p className="lead">Every Unfazed therapist is licensed, vetted and trained in evidence-based methods.</p>
        </div>
      </section>

      <section className="section care-areas">
        <div className="container">
          <h2>What we help with</h2>
          <div className="care-grid">
            {AREAS.map(([t, d]) => (
              <article className="card care-item" key={t}><h3>{t}</h3><p>{d}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tint">
        <div className="container care-split">
          <div>
            <h2>Three ways to meet</h2>
            <p className="lead">Choose the format that feels comfortable. You can change it any time.</p>
            <ul className="formats">
              {FORMATS.map(([t, d]) => (<li key={t}><h3>{t}</h3><p>{d}</p></li>))}
            </ul>
          </div>
          <div className="approaches card">
            <h3>Approaches our therapists use</h3>
            <ul>{APPROACHES.map((a) => <li key={a}>{a}</li>)}</ul>
            <p className="note">Not sure which suits you? Your therapist will explain their approach in the first session.</p>
          </div>
        </div>
      </section>

      <section className="cta-band section">
        <div className="container cta-box">
          <div><h2>Start with a short questionnaire.</h2><p>We'll suggest therapists who match your needs.</p></div>
          <Link to="/find-therapist" className="btn btn-light">Find your therapist</Link>
        </div>
      </section>
    </>
  );
}
