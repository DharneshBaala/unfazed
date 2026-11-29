
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './FAQ.css';

const QA = [
  [
    'Is online therapy as effective as in-person?',
    'For most common concerns such as anxiety, low mood and stress, research shows online therapy can be as effective as meeting in person. Your therapist will tell you if another kind of care would suit you better.',
  ],
  [
    'Are my sessions private?',
    'Yes. Sessions take place on a secure platform, and notes are visible only to you and your therapist. We never share your information without your consent, except where the law requires it.',
  ],
  [
    'How are Unfazed therapists chosen?',
    'Every therapist is licensed, has their qualifications verified and is trained in delivering care online.',
  ],
  [
    'What if I do not click with my therapist?',
    'You can switch to another therapist at no extra cost. A good fit matters, so we make changing easy.',
  ],
  [
    'Can I have sessions in my own language?',
    'Yes. You can filter therapists by language, including Tamil, Hindi, Kannada, Malayalam and English.',
  ],
  [
    'How do payments and cancellations work?',
    'You pay securely when you book. Free cancellation or rescheduling is available up to 12 hours before your session.',
  ],
  [
    'Is Unfazed for emergencies?',
    'No. If you are in crisis, call Tele-MANAS at 14416 or your local emergency number.',
  ],
];

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <div className="faq-page">

      {/* Page Header */}
      <section className="page-head">
        <div className="container">

          <span className="faq-eyebrow">
            HERE TO SUPPORT YOU
          </span>

          <h1>We're here to help.</h1>

          <p className="lead">
            A clearer path to the support you deserve.
          </p>

          <p className="faq-contact">
            Have a question? Explore answers about therapy,
            appointments, payments, and your Unfazed experience.
            Still need help? Contact us at{' '}
            <a href="mailto:hello@unfazed.in">
              hello@unfazed.in
            </a>.
          </p>

        </div>
      </section>

      {/* FAQ Section */}
      <section className="section faq-section">
        <div className="container faq-wrap">

          <div className="faq-intro">
            <span className="faq-section-label">
              COMMON QUESTIONS
            </span>

            <h2>How can we help you?</h2>

            <p>
              Browse answers to common questions about therapy,
              privacy, payments and getting started.
            </p>
          </div>

          {/* Accordion */}
          <ul className="faq">
            {QA.map(([q, a], i) => {
              const isOpen = open === i;

              return (
                <li
                  key={q}
                  className={isOpen ? 'open' : ''}
                >
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                    >
                      <span className="faq-question">
                        {q}
                      </span>

                      <span
                        className="plus"
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      className="faq-answer"
                      id={`faq-${i}`}
                    >
                      <p>{a}</p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {/* CTA */}
          <div className="faq-cta">
            <div className="faq-cta-content">
              <span className="faq-cta-label">
                YOUR NEXT STEP
              </span>

              <h2>Still deciding?</h2>

              <p>
                Meet your matches for free before you book.
              </p>

              <Link
                to="/find-therapist"
                className="btn btn-primary faq-cta-button"
              >
                Find your therapist
                <span aria-hidden="true"> →</span>
              </Link>
            </div>

            <div
              className="faq-cta-decoration"
              aria-hidden="true"
            >
              <span>?</span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
