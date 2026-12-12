import { Link } from "react-router-dom";
import {
  ArrowRight,
  HeartHandshake,
  Lock,
  Mail,
  MapPin,
  MessageCircleHeart,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

export default function LandingPage() {
  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <div className="landing-page" id="top">
      <header className="landing-navbar">
        <div className="landing-container landing-nav-inner">
          <a
            href="#top"
            className="brand-lockup"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("top");
            }}
          >
            <div className="brand-badge">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong className="brand-name">CampusCare</strong>
              <span className="brand-sub">Student Support Coordination</span>
            </div>
          </a>

          <nav className="landing-nav-links" aria-label="Landing navigation">
            <button
              type="button"
              className="nav-text-link"
              onClick={() => scrollToSection("top")}
            >
              Home
            </button>
            <button
              type="button"
              className="nav-text-link"
              onClick={() => scrollToSection("about")}
            >
              About Us
            </button>
            <Link to="/login" className="btn btn-primary btn-sm">
              Login
              <ArrowRight size={15} />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="landing-container hero-grid">
            <div className="hero-copy">
              <div className="hero-pill">
                <Sparkles size={14} />
                <span>Confidential University Support Platform</span>
              </div>
              <p className="hero-project-name">Student Support Coordination System</p>
              <h1>We&apos;re here to listen, guide and support you.</h1>
              <p className="hero-description">
                A safe, confidential space where students can ask everyday questions
                through our Guidance Desk or submit formal support requests handled
                directly by trained student committee members.
              </p>
              <div className="hero-cta-row">
                <Link to="/login" className="btn btn-primary btn-lg">
                  Login with College Account
                  <ArrowRight size={18} />
                </Link>
                <button
                  type="button"
                  className="btn btn-outline btn-lg"
                  onClick={() => scrollToSection("about")}
                >
                  Learn How It Works
                </button>
              </div>
              <div className="hero-trust-row">
                <span>
                  <Lock size={14} /> Private &amp; confidential
                </span>
                <span>
                  <Users size={14} /> Real student committee support
                </span>
              </div>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="hero-visual-card main-visual-card">
                <div className="visual-badge-row">
                  <span className="visual-pill">Guidance Desk</span>
                  <span className="visual-pill visual-pill-blue">
                    Formal Case Care
                  </span>
                </div>
                <div className="visual-step-list">
                  <div className="visual-step">
                    <div className="visual-step-icon">
                      <MessageCircleHeart size={18} />
                    </div>
                    <div>
                      <strong>Start informally when unsure</strong>
                      <small>
                        Chat with a committee member before deciding on a formal
                        request.
                      </small>
                    </div>
                  </div>
                  <div className="visual-step">
                    <div className="visual-step-icon">
                      <ShieldCheck size={18} />
                    </div>
                    <div>
                      <strong>Structured one-to-one coordination</strong>
                      <small>
                        Every formal request gets a sequential case number and
                        dedicated coordinator.
                      </small>
                    </div>
                  </div>
                  <div className="visual-step">
                    <div className="visual-step-icon">
                      <HeartHandshake size={18} />
                    </div>
                    <div>
                      <strong>Support until resolution</strong>
                      <small>
                        Exchange messages and documents securely once your case is
                        accepted.
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="landing-container">
            <div className="section-intro">
              <span className="eyebrow">ABOUT US</span>
              <h2>Thoughtful coordination built around student wellbeing.</h2>
              <p>
                Whether you need quick advice or sustained support through a difficult
                situation, the Student Support Coordination System connects you with
                dedicated committee members in a single, transparent workflow.
              </p>
            </div>

            <div className="about-cards-grid">
              <article className="surface-card about-card">
                <div className="about-icon">
                  <Users size={20} />
                </div>
                <h3>Student Support Committee</h3>
                <p>
                  A trained committee of peer coordinators serves as your primary point
                  of contact, reviewing incoming requests with empathy, urgency
                  prioritization, and strict confidentiality.
                </p>
              </article>

              <article className="surface-card about-card">
                <div className="about-icon">
                  <MessageCircleHeart size={20} />
                </div>
                <h3>Informal Guidance Desk</h3>
                <p>
                  Have a general question or unsure which support category fits? Start an
                  informal conversation with a real committee member—separate from
                  formal case records.
                </p>
              </article>

              <article className="surface-card about-card">
                <div className="about-icon">
                  <ShieldCheck size={20} />
                </div>
                <h3>Formal Support Requests</h3>
                <p>
                  Submit structured requests with issue descriptions, categories, and
                  emergency indicators. Once a committee member accepts your case, private
                  chat and document sharing unlock automatically.
                </p>
              </article>

              <article className="surface-card about-card">
                <div className="about-icon">
                  <HeartHandshake size={20} />
                </div>
                <h3>Coordinated to Resolution</h3>
                <p>
                  Track status from Awaiting Acceptance to In Progress and Resolved.
                  Completed cases remain available in your History for one year with
                  downloadable records.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container footer-grid">
          <div className="footer-brand-col">
            <div className="brand-lockup">
              <div className="brand-badge">
                <ShieldCheck size={16} />
              </div>
              <div>
                <strong className="brand-name">CampusCare</strong>
                <span className="brand-sub">Student Support Coordination System</span>
              </div>
            </div>
            <p className="footer-note">
              Confidential support coordination for authorized university students and
              support committee members.
            </p>
          </div>

          <div className="footer-col">
            <h4>University Information</h4>
            <ul>
              {/* <li>
                <MapPin size={14} /> Office of Student Wellbeing, University Campus
              </li>
              <li>Mon – Fri · 9:00 AM – 6:00 PM</li> */}
              <li>Emergency cases prioritized 24/7 by committee rotation</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact &amp; Support</h4>
            <ul>
              
              {/* <li>
                <Mail size={14} /> support-committee@university.edu
              </li>
              <li>
                <Phone size={14} /> Campus Helpline: +1 (555) 014-8900
              </li>
               */}
              <li>Urgent safety threat? Contact local emergency services.</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Helpful Links</h4>
            <ul>
              <li>
                <a
                  href="#top"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("top");
                  }}
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection("about");
                  }}
                >
                  About the Committee
                </a>
              </li>
              <li>
                <Link to="/login">College Account Login</Link>
              </li>
              <li>
                <a href="#about">Privacy &amp; Confidentiality Policy</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="landing-container footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} Student Support Coordination System.
            All rights reserved.
          </span>
          <span>1-Year Resolved Case Retention · Confidentiality First</span>
        </div>
      </footer>
    </div>
  );
}
