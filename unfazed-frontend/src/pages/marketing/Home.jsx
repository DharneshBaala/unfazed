
import { Link } from 'react-router-dom';
import './Home.css';

const SUPPORT_AREAS = [
  {
    icon: '〰',
    title: 'Feeling overwhelmed?',
    description:
      'When thoughts feel difficult to manage, find a space to slow down, reflect and regain perspective.',
    link: 'Explore support',
  },
  {
    icon: '♡',
    title: 'Relationship challenges?',
    description:
      'Explore communication, boundaries and connection in a supportive environment.',
    link: 'Relationship care',
  },
  {
    icon: '✧',
    title: 'Seeking inner clarity?',
    description:
      'Understand your emotions, explore life transitions and reconnect with what matters.',
    link: 'Self discovery',
  },
  {
    icon: '◎',
    title: 'Need someone to listen?',
    description:
      'Share what is on your mind in a respectful space where your experiences matter.',
    link: 'Find support',
  },
];

const SERVICES = [
  {
    tag: 'Individual',
    title: 'Individual Therapy',
    description:
      'One-to-one conversations to explore emotions, challenges and personal growth.',
    duration: 'Personal sessions',
  },
  {
    tag: 'Relationships',
    title: 'Relationship Counselling',
    description:
      'Build healthier communication, understand differences and strengthen connections.',
    duration: 'Joint support',
  },
  {
    tag: 'Wellbeing',
    title: 'Stress Management',
    description:
      'Explore practical ways to manage everyday pressure and build healthier routines.',
    duration: 'Guided support',
  },
  {
    tag: 'Growth',
    title: 'Self Discovery',
    description:
      'Understand your thoughts, values and patterns through guided reflection.',
    duration: 'Personal growth',
  },
  {
    tag: 'Students',
    title: 'Student Support',
    description:
      'Navigate academic pressure, transitions and the challenges of student life.',
    duration: 'Student wellbeing',
  },
  {
    tag: 'Lifestyle',
    title: 'Emotional Wellbeing',
    description:
      'Develop a better understanding of your emotions and everyday experiences.',
    duration: 'Ongoing care',
  },
];

const JOURNEY = [
  {
    number: '01',
    title: 'Reach Out',
    description:
      'Take the first step by sharing what you are looking for and the support you need.',
  },
  {
    number: '02',
    title: 'Find Your Match',
    description:
      'Explore therapist profiles and choose someone whose approach feels right.',
  },
  {
    number: '03',
    title: 'Start Talking',
    description:
      'Begin your sessions and share your experiences at a comfortable pace.',
  },
  {
    number: '04',
    title: 'Grow Forward',
    description:
      'Continue learning about yourself and work towards meaningful personal goals.',
  },
];

const VALUES = [
  {
    icon: '◇',
    title: 'Respect and Privacy',
    description:
      'Your experiences deserve to be treated with care, respect and discretion.',
  },
  {
    icon: '✧',
    title: 'Compassionate Support',
    description:
      'Every conversation begins with listening and understanding.',
  },
  {
    icon: '◷',
    title: 'Your Own Pace',
    description:
      'Move forward at a pace that feels comfortable and manageable.',
  },
  {
    icon: '⌘',
    title: 'Flexible Sessions',
    description:
      'Explore the available session options and find what works for you.',
  },
];

export default function Home() {
  return (
    <main className="home-page">

      
      {/* HERO */}
      <section className="home-hero">
        <div className="home-container home-hero-grid">

          <div className="home-hero-content">
            <span className="home-eyebrow home-hero-eyebrow">
              A SAFE, JUDGMENT-FREE SPACE
            </span>

            <h1>
              Your feelings deserve a space to be{' '}
              <em>understood.</em>
            </h1>

            <p className="home-hero-description">
              Life can feel overwhelming sometimes. You do not
              have to figure everything out alone. We are here
              to listen, understand and support you at your own pace.
            </p>

            <div className="home-hero-buttons">
              <Link to="/find-therapist" className="home-btn home-btn-white">
                Start Your Journey <span>↗</span>
              </Link>

              <Link to="/therapists" className="home-btn home-btn-outline">
                Meet Our Therapists
              </Link>
            </div>

            <div className="home-hero-note">
              <span className="home-note-icon">✦</span>
              A thoughtful first step towards understanding yourself.
            </div>
          </div>

        </div>
      </section>


      {/* TRUST STRIP */}
      <section className="home-trust-strip">
        <div className="home-container home-trust-grid">
          <div><span>◇</span> Respectful conversations</div>
          <div><span>✧</span> Thoughtful therapist support</div>
          <div><span>⌘</span> Flexible session options</div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="home-about home-section">
        <div className="home-container home-about-grid">

          <div className="home-about-image-wrap">
            <img
              src="
https://lh3.googleusercontent.com/aida-public/AB6AXuDgjk8ldlHesZUatm5kH5WzCk0USiVeOXw6TGXfZgWXYHkj7yEJ6Xtbnhf-c4Px0tPaGvKf_PSJ5nlJJ4AMshhVvLOY4HXokKJQmE7-OFu3HEh30HPUjS8TSmtEuECTWqitGp-Guxn_72Bw31j66bEawT-NYH75tUhO-bxfEPHt22-TB2TqwTrXo1k-9qnWMe924qmhqvHyi7goWeq1he_tvxovyqffs9lKfxVr_QY"
              alt="A calm professional environment"
              className="home-about-image"
            />

            <div className="home-about-note">
              <span>OUR PHILOSOPHY</span>
              <p>
                Understanding begins when we make room to listen.
              </p>
            </div>
          </div>

          <div className="home-about-content">
            <span className="home-eyebrow">WHO WE ARE</span>

            <h2>
              A little more understanding.
              A little less judgment.
            </h2>

            <p>
              At Unfazed, we believe that mental wellbeing is
              an important part of everyday life. Everyone
              deserves a space where they can express themselves
              without feeling judged.
            </p>

            <p>
              Our aim is to make exploring emotional wellbeing
              feel more approachable through thoughtful support,
              meaningful conversations and care that respects
              your individual journey.
            </p>

            <Link to="/how-it-works" className="home-text-link">
              Discover Our Approach <span>→</span>
            </Link>
          </div>

        </div>
      </section>

      {/* SUPPORT AREAS */}
      <section className="home-support home-section">
        <div className="home-container">

          <div className="home-section-heading">
            <span className="home-eyebrow">WE HEAR YOU</span>
            <h2>
              Whatever you are carrying,
              you do not have to carry it alone.
            </h2>
            <p>
              Everyone's experience is different. Start by exploring
              the kind of support that feels relevant to you.
            </p>
          </div>

          <div className="home-support-grid">
            {SUPPORT_AREAS.map((area) => (
              <article className="home-support-card" key={area.title}>
                <div className="home-card-icon">{area.icon}</div>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
                <Link to="/our-care" className="home-card-link">
                  {area.link} <span>→</span>
                </Link>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* SERVICES */}
      <section className="home-services home-section">
        <div className="home-container">

          <div className="home-services-heading">
            <div>
              <span className="home-eyebrow">OUR CARE & SERVICES</span>
              <h2>Support for every part of your journey.</h2>
              <p>
                Explore different ways to work towards emotional
                wellbeing, personal understanding and growth.
              </p>
            </div>

            <Link to="/our-care" className="home-pill-link">
              Explore Our Care <span>→</span>
            </Link>
          </div>

          <div className="home-services-grid">
            {SERVICES.map((service) => (
              <article className="home-service-card" key={service.title}>
                <div className="home-service-top">
                  <span className="home-service-tag">{service.tag}</span>
                </div>

                <h3>{service.title}</h3>
                <p>{service.description}</p>

                <div className="home-service-footer">
                  <span>{service.duration}</span>
                  <Link to="/our-care">Learn More →</Link>
                </div>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* THERAPISTS */}
      <section className="home-therapists home-section">
        <div className="home-container home-therapist-grid">

          <div className="home-therapist-content">
            <span className="home-eyebrow">OUR THERAPISTS</span>

            <h2>
              Real conversations.
              Support that listens.
            </h2>

            <p>
              Finding someone you feel comfortable talking to
              matters. Explore therapist profiles, learn about
              their areas of practice and choose a professional
              who suits your needs.
            </p>

            <Link to="/therapists" className="home-btn home-btn-dark">
              Meet Our Therapists <span>→</span>
            </Link>
          </div>

          <div className="home-therapist-visual">
            <img
             
src="https://lh3.googleusercontent.com/aida-public/AB6AXuAIOMFo-z8l_-D_q-YQaGELyfit74saz5bTacKHcMAJsh_yflYIwmBy85NLnlMO5FuI7n58p7pA7xs23ejhW5cEIcP1G5UCWKt2bhA4jlRe0uL7tmIoJIQY2fo3oUXsZ4T_xUqaiGRl4tvwR8yYboBqOKAtCH7C09nBF-Sxb6L8sCC-ZKjVpPGxzE6oE5CkA-peShnHxLP0RrW3pMuRUEvmhVLLCYYAII14rfaN2aU"

              alt="People having a supportive conversation"
            />

            <div className="home-therapist-overlay">
              <span>YOUR JOURNEY MATTERS</span>
              <h3>Find a connection that feels right.</h3>
              <Link to="/find-therapist">Find Your Therapist →</Link>
            </div>
          </div>

        </div>
      </section>

      {/* JOURNEY */}
      <section className="home-journey home-section">
        <div className="home-container">

          <div className="home-section-heading home-centered">
            <span className="home-eyebrow">HOW IT UNFOLDS</span>
            <h2>Your journey. Your pace. Our support.</h2>
            <p>
              From your first step to every conversation that follows,
              take the journey at a pace that feels right.
            </p>
          </div>

          <div className="home-journey-grid">
            {JOURNEY.map((step) => (
              <article className="home-journey-card" key={step.number}>
                <span className="home-step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* VALUES */}
      <section className="home-values home-section">
        <div className="home-container home-values-grid">

          <div className="home-values-intro">
            <span className="home-eyebrow">WHAT MATTERS TO US</span>
            <h2>Because feeling understood matters.</h2>
            <p>
              Meaningful support begins with respect, compassion
              and an understanding that every person's journey
              is different.
            </p>

            <div className="home-values-highlight">
              <span>♡</span>
              <div>
                <strong>Your experience matters.</strong>
                <p>
                  You deserve to be heard with patience and respect.
                </p>
              </div>
            </div>
          </div>

          <div className="home-values-cards">
            {VALUES.map((value) => (
              <article className="home-value-card" key={value.title}>
                <div className="home-card-icon">{value.icon}</div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="home-final-cta">
        <div className="home-cta-inner">
          <span className="home-eyebrow home-cta-eyebrow">
            A GENTLE NEXT STEP
          </span>

          <h2>
            You do not need to have everything
            figured out to begin.
          </h2>

          <p>
            Starting a conversation can be a meaningful first step.
            Explore your options whenever you feel ready.
          </p>

          <div className="home-cta-buttons">
            <Link to="/find-therapist" className="home-btn home-btn-white">
              Find Your Therapist <span>↗</span>
            </Link>

            <Link to="/our-care" className="home-btn home-btn-outline">
              Explore Our Care
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
