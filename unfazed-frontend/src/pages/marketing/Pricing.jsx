
import { Link } from 'react-router-dom';
import './Pricing.css';

// Placeholder prices. Update to match your real plans.
const PLANS = [
  {
    name: 'Single session',
    price: '1,200',
    unit: 'per session',
    blurb: 'Try therapy with no commitment.',
    items: [
      '50-minute session',
      'Video or audio',
      'Free therapist switch'
    ],
    featured: false
  },
  {
    name: 'Care plan',
    price: '4,200',
    unit: 'per month',
    blurb: 'Weekly sessions for steady progress.',
    items: [
      '4 sessions each month',
      'Chat between sessions',
      'Session notes in your portal',
      'Free therapist switch'
    ],
    featured: true
  },
  {
    name: 'Care plan plus',
    price: '7,500',
    unit: 'per month',
    blurb: 'Extra support when life feels heavy.',
    items: [
      '8 sessions each month',
      'Priority chat replies',
      'Guided exercises and journaling',
      'Free therapist switch'
    ],
    featured: false
  },
];

export default function Pricing() {
  return (
    <div className="pricing-page">

      {/* Page Header */}
      <section className="page-head">
        <div className="container">
          <h1>Clear prices, no surprises.</h1>
          <p className="lead">
            Pay per session or save with a monthly plan. Cancel any time.
          </p>
        </div>
      </section>

      {/* Pricing Plans */}
      <section className="section pricing-section">
        <div className="container">

          <div className="pricing-intro">
            <span className="pricing-eyebrow">SIMPLE AND TRANSPARENT</span>
            <h2>Choose the support that works for you.</h2>
            <p>
              Flexible options to help you take care of your mental wellbeing.
            </p>
          </div>

          <div className="plans">
            {PLANS.map((p) => (
              <article
                key={p.name}
                className={`plan ${p.featured ? 'plan-featured' : ''}`}
              >
                {p.featured && (
                  <span className="plan-badge">Most chosen</span>
                )}

                <h3>{p.name}</h3>

                <p className="plan-blurb">{p.blurb}</p>

                <div className="plan-price">
                  <span className="currency">₹</span>
                  <span className="amount">{p.price}</span>
                </div>

                <p className="plan-unit">{p.unit}</p>

                <div className="plan-divider"></div>

                <ul>
                  {p.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <Link
                  to="/find-therapist"
                  className={`plan-button ${p.featured ? 'plan-button-featured' : ''}`}
                >
                  Choose {p.name.toLowerCase()}
                </Link>
              </article>
            ))}
          </div>

          <p className="price-note">
            Prices include GST. Therapist fees vary by experience, so the
            exact amount appears when you book.
          </p>

        </div>
      </section>

    </div>
  );
}
