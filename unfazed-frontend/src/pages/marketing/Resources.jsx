import { useState } from 'react';

import anxietyImage from '../../assets/anxiety.png';
import workImage from '../../assets/work.png';
import relationshipsImage from '../../assets/relationships.png';
import sleepImage from '../../assets/sleep.png';
import therapyImage from '../../assets/therapy.png';
import griefImage from '../../assets/grief.png';

import './Resources.css';

// Placeholder articles. Replace with CMS or API data later.
const POSTS = [
  {
    cat: 'Anxiety',
    title: 'A two-minute breathing reset for racing thoughts',
    time: '4 min read',
    image: anxietyImage,
  },
  {
    cat: 'Work',
    title: 'How to tell burnout from a bad week',
    time: '6 min read',
    image: workImage,
  },
  {
    cat: 'Relationships',
    title: 'Having the conversation you keep putting off',
    time: '5 min read',
    image: relationshipsImage,
  },
  {
    cat: 'Sleep',
    title: 'Why your mind gets loud at night, and what helps',
    time: '5 min read',
    image: sleepImage,
  },
  {
    cat: 'Therapy 101',
    title: 'What to expect in your first therapy session',
    time: '3 min read',
    image: therapyImage,
  },
  {
    cat: 'Grief',
    title: 'Grief has no timeline: gentle ways to carry loss',
    time: '7 min read',
    image: griefImage,
  },
];

const CATS = ['All', ...new Set(POSTS.map((p) => p.cat))];

export default function Resources() {
  const [cat, setCat] = useState('All');

  const shown =
    cat === 'All'
      ? POSTS
      : POSTS.filter((p) => p.cat === cat);

  return (
    <div className="resources-page">

      {/* Page Header */}
      <section className="page-head">
        <div className="container">
          <span className="resources-eyebrow">
            THE UNFAZED LIBRARY
          </span>

          <h1>Small reads for a steadier mind.</h1>

          <p className="lead">
            Practical guides written with our therapists.
          </p>
        </div>
      </section>

      {/* Resources Section */}
      <section className="section resources-section">
        <div className="container">

          <div className="resources-intro">
            <h2>Explore our latest reads</h2>

            <p>
              Find helpful ideas and practical guidance for everyday wellbeing.
            </p>
          </div>

          {/* Category Filters */}
          <div
            className="res-filters"
            role="group"
            aria-label="Filter by topic"
          >
            {CATS.map((c) => (
              <button
                key={c}
                type="button"
                className={`res-filter ${c === cat ? 'on' : ''}`}
                aria-pressed={c === cat}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Article Count */}
          <p className="resources-count">
            Showing {shown.length}{' '}
            {shown.length === 1 ? 'article' : 'articles'}
          </p>

          {/* Article Cards */}
          <div className="res-grid">
            {shown.map((p) => (
              <article className="res-card" key={p.title}>

                {/* Article Image */}
                <div className="res-art">
                  <img
                    src={p.image}
                    alt={`${p.cat} illustration`}
                    loading="lazy"
                  />

                  <span className="res-art-label">
                    UNFAZED JOURNAL
                  </span>
                </div>

                {/* Article Content */}
                <div className="res-content">

                  <span className="chip">
                    {p.cat}
                  </span>

                  <h3>{p.title}</h3>

                  <div className="res-card-footer">
                    <span className="res-time">
                      {p.time}
                    </span>

                    <span className="res-read">
                      Coming soon
                    </span>
                  </div>

                </div>
              </article>
            ))}
          </div>

          {/* Emergency Support */}
          <aside className="crisis">

            <div className="crisis-icon" aria-hidden="true">
              !
            </div>

            <div className="crisis-content">

              <span className="crisis-label">
                HERE WHEN YOU NEED SUPPORT
              </span>

              <h2>
                Need to talk to someone right now?
              </h2>

              <p>
                Unfazed is not an emergency service. Tele-MANAS offers free,
                confidential support at <strong>14416</strong>. If you are
                in immediate danger, call your local emergency number.
              </p>

            </div>
          </aside>

        </div>
      </section>

    </div>
  );
}
