import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import {
  CheckCircle2,
  ShieldCheck,
  Code2,
  Mail,
  User,
  Building2,
  Menu,
  X,
} from "lucide-react";
import "./LandingPage.css";

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  return (
    <div className="landing-page">
      {/* =========================================================================
          TOP NAVBAR (Pure White Surface with Slanted Brand Gold Accent)
          ========================================================================= */}
      <header className="edumon-navbar">
        {/* Left: Brand Logo */}
        <div className="edumon-nav-left">
          <Logo height={44} href="/" />
        </div>

        {/* Center: Navigation Links (Pure White background, dark text) */}
        <div className="edumon-nav-center" role="navigation" aria-label="Main navigation">
          <Link to="/" className="nav-item-link">
            Home
          </Link>

          <Link to="/how-it-works" className="nav-item-link">
            How It Works
          </Link>

          <Link to="/signup" className="nav-item-link">
            Hiring Partners
          </Link>
        </div>

        {/* Right: Slanted Brand Gold Wedge */}
        <div className="edumon-nav-right-wedge">
          <div className="wedge-actions">
            <Link
              to="/contact"
              className="wedge-action-icon"
              title="Contact Us"
              aria-label="Contact Us"
            >
              <Mail size={19} strokeWidth={2.4} />
            </Link>

            <Link to="/login" className="btn-login-ghost">
              Login
            </Link>

            <button
              type="button"
              className="btn-register-pill"
              onClick={() => setRegisterModalOpen(true)}
            >
              Register
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <button
          type="button"
          className="mobile-hamburger-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            Home
          </Link>
          <Link
            to="/how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            How It Works
          </Link>
          <Link
            to="/signup"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            Hiring Partners
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            Contact Us
          </Link>
          <div className="mobile-drawer-footer">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="mobile-login-btn"
            >
              Login
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setRegisterModalOpen(true);
              }}
              className="mobile-register-btn"
            >
              Register
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          HERO SECTION (Navy #081028)
          ========================================================================= */}
      <div className="hero-wrapper">
        <div className="hero-content-container">
          <div className="hero-grid">
            {/* Left Column (55%) */}
            <div className="hero-col-left">
              <h1 className="hero-headline">
                Connecting the right skillset to the right roles.
              </h1>

              <p className="hero-subheadline">
                MERIT CORE verifies real skills through evidence, real projects,
                real certifications, and real reviewed work so employers can hire
                with confidence and members can get hired on merit, not
                guesswork.
              </p>

              <div className="hero-button-row">
                <Link to="/signup" className="btn-primary-gold">
                  Get Verified
                </Link>
                <Link to="/signup" className="btn-secondary-outline">
                  I&apos;m Hiring Talent
                </Link>
              </div>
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
          SECTION: FINAL CTA (Navy #081028)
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
          SECTION: FOOTER (WeWire-style 2-tier structure, Brand Colors, No Fake Content)
          ========================================================================= */}
      <footer className="landing-footer">
        <div className="landing-footer-container">
          {/* Top Block: Brand Logo & Mission Tagline */}
          <div className="wewire-footer-top">
            <div className="footer-logo-box">
              <Logo height={44} href="/" />
            </div>
            <p className="wewire-footer-tagline">
              Proof-based hiring and verified skill certification for industry.
            </p>
          </div>

          <div className="footer-horizontal-divider"></div>

          {/* Bottom Block: Minimal Clean Row */}
          <div className="wewire-footer-bottom">
            <span className="footer-copyright">
              &copy; {new Date().getFullYear()} MERIT-CORE. All rights reserved.
            </span>
            <div className="wewire-footer-links">
              <Link to="/signup" className="wewire-footer-link">
                Hiring Partners
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* =========================================================================
          POPUP MODAL: REGISTER SELECTION (Member vs. Hiring Partner)
          ========================================================================= */}
      {registerModalOpen && (
        <div
          className="landing-modal-overlay"
          onClick={() => setRegisterModalOpen(false)}
        >
          <div
            className="landing-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="register-modal-title"
          >
            <div className="landing-modal-header">
              <div>
                <h2 id="register-modal-title" className="landing-modal-title">
                  Create Your Account
                </h2>
                <p className="landing-modal-subtitle">
                  Choose how you would like to join MERIT-CORE:
                </p>
              </div>
              <button
                type="button"
                className="landing-modal-close"
                onClick={() => setRegisterModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="landing-register-cards">
              <button
                type="button"
                className="landing-register-card"
                onClick={() => {
                  setRegisterModalOpen(false);
                  navigate("/signup");
                }}
              >
                <div className="landing-register-card-icon">
                  <User size={24} />
                </div>
                <div className="landing-register-card-text">
                  <h3>Register as Member</h3>
                  <p>
                    For candidates, students, and professionals to verify skills
                    through audited project code and get hired on merit.
                  </p>
                </div>
              </button>

              <button
                type="button"
                className="landing-register-card"
                onClick={() => {
                  setRegisterModalOpen(false);
                  navigate("/signup");
                }}
              >
                <div className="landing-register-card-icon">
                  <Building2 size={24} />
                </div>
                <div className="landing-register-card-text">
                  <h3>Register as Hiring Partner</h3>
                  <p>
                    For employers, recruiters, and companies looking to discover,
                    benchmark, and hire pre-screened, verified talent.
                  </p>
                </div>
              </button>
            </div>

            <div className="landing-modal-footer">
              <span>Already have an account?</span>{" "}
              <Link to="/login" onClick={() => setRegisterModalOpen(false)}>
                Sign In &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
