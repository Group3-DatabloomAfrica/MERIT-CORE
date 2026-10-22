import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import {
  CheckCircle2,
  ShieldCheck,
  Code2,
} from "lucide-react";
import "./LandingPage.css";

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* =========================================================================
          SECTION 1 — HEADER & SECTION 2 — HERO (Navy #081028)
          ========================================================================= */}
      <div className="hero-wrapper">
        {/* Navigation Bar */}
        <header className="hero-nav">
          <div className="hero-nav-brand">
            <div
              style={{
                background: "#ffffff",
                padding: "8px 14px",
                borderRadius: "10px",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              <Logo height={48} href="/" />
            </div>
          </div>

          <nav className="hero-nav-menu" aria-label="Main navigation">
            <Link to="/opportunities">Explore Roles</Link>
            <a href="#how-it-works">How It Works</a>
            <a href="#proof-vs-cv">Proof vs CV</a>
            <a href="#for-partners">For Partners</a>
          </nav>

          <div className="hero-nav-actions">
            <Link to="/login" className="btn-nav-login">
              Log In
            </Link>
            <Link to="/signup" className="btn-nav-enroll">
              Enroll Now
            </Link>
          </div>
        </header>

        {/* Hero Section */}
        <div className="hero-content-container">
          <div className="hero-grid">
            {/* Left Column (55%) */}
            <div className="hero-col-left">
              <div className="hero-pill-badge">
                <span className="hero-pill-dot">●</span> PROOF-BASED HIRING PLATFORM
              </div>

              <h1 className="hero-headline">
                Connecting the right skillset to the right roles.
              </h1>

              <p className="hero-subheadline">
                MERIT-CORE verifies real skills through evidence — real projects,
                real certifications, real reviewed work — so employers can hire
                with confidence, and members can get hired on merit, not
                guesswork.
              </p>

              <div className="hero-button-row">
                <Link to="/signup" className="btn-primary-gold">
                  Get Verified — It&apos;s Free
                </Link>
                <Link to="/signup" className="btn-secondary-outline">
                  I&apos;m Hiring Talent
                </Link>
              </div>

              <p className="hero-trust-text">
                Built for job seekers and employers across Ghana.
              </p>
            </div>

            {/* Right Column (45%) — Verified Skill Card Mockup */}
            <div className="hero-col-right">
              <div className="hero-card-floating">
                {/* Top Badge */}
                <div className="skill-card-badge-row">
                  <div className="skill-card-gold-icon">
                    <CheckCircle2 size={16} strokeWidth={2.6} />
                  </div>
                  <span className="skill-card-badge-label">VERIFIED SKILL</span>
                </div>

                {/* Skill Title */}
                <h3 className="skill-card-title">React.js</h3>

                {/* Level Indicator (3 of 4 filled) */}
                <div className="skill-card-level-section">
                  <div className="skill-card-level-header">
                    <span>Level 3 of 4</span>
                    <strong>Proficient</strong>
                  </div>
                  <div className="skill-card-bars">
                    <div className="skill-bar filled"></div>
                    <div className="skill-bar filled"></div>
                    <div className="skill-bar filled"></div>
                    <div className="skill-bar unfilled"></div>
                  </div>
                </div>

                {/* Caption / Evidence details */}
                <div className="skill-card-caption">
                  <Code2 size={15} className="skill-card-caption-icon" />
                  <span>Ghana E-Commerce Merchant Dashboard (Capstone)</span>
                </div>

                {/* Subtle audit endorsement */}
                <div className="skill-card-audit-tag">
                  <ShieldCheck size={14} color="#14325C" />
                  <span>Audited Evidence • Industry Validated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION 3 — TRUST BAR (White Background)
          ========================================================================= */}
      <section className="trustbar-section">
        <div className="trustbar-container">
          <div className="trustbar-label">ROLES ACROSS</div>
          <div className="trustbar-items">
            <span>Fintech</span>
            <span className="trustbar-dot" aria-hidden="true">·</span>
            <span>Healthtech</span>
            <span className="trustbar-dot" aria-hidden="true">·</span>
            <span>E-Commerce</span>
            <span className="trustbar-dot" aria-hidden="true">·</span>
            <span>Payments</span>
            <span className="trustbar-dot" aria-hidden="true">·</span>
            <span>SaaS</span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4 — THE PROBLEM → THE SOLUTION (#EEF1F6 Background)
          ========================================================================= */}
      <section className="comparison-section" id="proof-vs-cv">
        <div className="comparison-container">
          <h2 className="comparison-heading">
            CVs tell you what someone claims. MERIT-CORE shows you what&apos;s
            proven.
          </h2>

          <div className="comparison-grid">
            {/* Left Card: The Old Way */}
            <div className="comparison-card card-old-way">
              <div className="card-tag tag-old-way">THE OLD WAY</div>
              <ul className="comparison-list">
                <li>
                  <span className="list-icon" aria-hidden="true">❌</span>
                  <span>Unverifiable CV claims</span>
                </li>
                <li>
                  <span className="list-icon" aria-hidden="true">❌</span>
                  <span>No way to confirm actual skill level</span>
                </li>
                <li>
                  <span className="list-icon" aria-hidden="true">❌</span>
                  <span>Employers gamble on every hire</span>
                </li>
              </ul>
            </div>

            {/* Right Card: The MERIT-CORE Way */}
            <div className="comparison-card card-merit-way">
              <div className="card-tag tag-merit-way">THE MERIT-CORE WAY</div>
              <ul className="comparison-list">
                <li>
                  <span className="list-icon" aria-hidden="true">✅</span>
                  <span>Evidence-backed verified skills</span>
                </li>
                <li>
                  <span className="list-icon" aria-hidden="true">✅</span>
                  <span>Clear skill levels (Foundational → Expert)</span>
                </li>
                <li>
                  <span className="list-icon" aria-hidden="true">✅</span>
                  <span>Employers hire with confidence</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5 — HOW IT WORKS (White Background)
          ========================================================================= */}
      <section className="how-it-works-section" id="how-it-works">
        <div className="how-it-works-container">
          <h2 className="section-heading">How MERIT-CORE Works</h2>

          <div className="steps-grid">
            {/* Step 1 */}
            <div className="step-card">
              <div className="step-number-badge">1</div>
              <h3 className="step-title">Submit Evidence</h3>
              <p className="step-body">
                Upload real project work, certifications, or completed
                assessments.
              </p>
            </div>

            {/* Step 2 */}
            <div className="step-card">
              <div className="step-number-badge">2</div>
              <h3 className="step-title">Get Verified</h3>
              <p className="step-body">
                Reviewers confirm your skill level — from foundational to expert.
              </p>
            </div>

            {/* Step 3 */}
            <div className="step-card">
              <div className="step-number-badge">3</div>
              <h3 className="step-title">Match to Roles</h3>
              <p className="step-body">
                Employers see your verified profile and match you to real open
                opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 6 — CAPABILITY STATS BAR (Full-width Navy #081028)
          ========================================================================= */}
      <section className="stats-bar-section">
        <div className="stats-bar-container">
          <div className="stat-item">
            <div className="stat-number">4</div>
            <div className="stat-label">
              Skill Levels — Foundational to Expert
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-number">100%</div>
            <div className="stat-label">
              Evidence-Based Verification — No Self-Reported Claims
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-number">2</div>
            <div className="stat-label">
              Verified Roles — Members &amp; Hiring Partners
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 7 — FOR HIRING PARTNERS (#EEF1F6 Background)
          ========================================================================= */}
      <section className="partners-section" id="for-partners">
        <div className="partners-container">
          <div className="partners-grid">
            {/* Left Column: Copy & CTA */}
            <div className="partners-col-left">
              <div className="partners-tag">FOR HIRING PARTNERS</div>
              <h2 className="partners-heading">
                Hire based on proof, not promises.
              </h2>
              <p className="partners-body">
                Skip the guesswork of unverifiable resumes. See exactly what
                candidates can do — backed by real, reviewed evidence — before you
                ever schedule an interview.
              </p>
              <Link to="/signup" className="btn-primary-gold">
                Partner With Us
              </Link>
            </div>

            {/* Right Column: Scaled-down Verified Skill Card */}
            <div className="partners-col-right">
              <div className="partner-skill-card-scaled">
                {/* Top Badge */}
                <div className="skill-card-badge-row">
                  <div className="skill-card-gold-icon">
                    <CheckCircle2 size={16} strokeWidth={2.6} />
                  </div>
                  <span className="skill-card-badge-label">VERIFIED SKILL</span>
                </div>

                {/* Skill Title */}
                <h3 className="partner-skill-card-title">Node.js / Express</h3>

                {/* Level Indicator (3 of 4 filled) */}
                <div className="skill-card-level-section">
                  <div className="skill-card-level-header">
                    <span>Level 3 of 4</span>
                    <strong>Proficient</strong>
                  </div>
                  <div className="skill-card-bars">
                    <div className="skill-bar filled"></div>
                    <div className="skill-bar filled"></div>
                    <div className="skill-bar filled"></div>
                    <div className="skill-bar unfilled"></div>
                  </div>
                </div>

                {/* Caption / Evidence details */}
                <div className="skill-card-caption">
                  <Code2 size={15} className="skill-card-caption-icon" />
                  <span>Payments API Integration (Capstone)</span>
                </div>

                {/* Subtle audit endorsement */}
                <div className="skill-card-audit-tag">
                  <ShieldCheck size={14} color="#14325C" />
                  <span>Audited Evidence • Industry Validated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 8 — FINAL CTA (Navy #081028)
          ========================================================================= */}
      <section className="final-cta-section">
        <div className="final-cta-container">
          <h2 className="final-cta-heading">Ready to prove what you can do?</h2>
          <p className="final-cta-subtext">
            Join MERIT-CORE and let your verified skills open doors.
          </p>
          <Link to="/signup" className="btn-primary-gold">
            Create Your Free Account
          </Link>
        </div>
      </section>

      {/* =========================================================================
          SECTION 9 — FOOTER (Dark Navy #091a30)
          ========================================================================= */}
      <footer className="landing-footer">
        <div className="landing-footer-top">
          <div className="landing-footer-brand">
            <div
              style={{
                background: "#ffffff",
                padding: "8px 14px",
                borderRadius: "10px",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              <Logo variant="full" height={48} href="/" />
            </div>
            <p>The right skillset for the right career job in Ghana.</p>
          </div>

          <div className="landing-footer-links-group">
            <div className="landing-footer-col">
              <h4>Ecosystem</h4>
              <Link to="/signup">For Members</Link>
              <Link to="/login">For Hiring Partners</Link>
              <Link to="/login">For University Admins</Link>
            </div>
            <div className="landing-footer-col">
              <h4>Platform</h4>
              <a href="#how-it-works">How It Works</a>
              <a href="#proof-vs-cv">Proof vs CV</a>
              <a href="#for-partners">For Employers</a>
            </div>
            <div className="landing-footer-col">
              <h4>Legal &amp; Consent</h4>
              <Link to="/signup">Candidate Terms</Link>
              <Link to="/signup">Institutional Sign-off</Link>
              <Link to="/login">Support</Link>
            </div>
          </div>
        </div>

        <div className="landing-footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} MERIT-CORE. Built for Ghana&apos;s
            Career Ecosystem.
          </span>
          <span>Proof-Based Hiring • Consent-Driven • Evidence-Validated</span>
        </div>
      </footer>
    </div>
  );
}
