import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import {
  CheckCircle2,
  ShieldCheck,
  Code2,
  Search,
  ShoppingBag,
  Menu,
  X,
  Upload,
  Target,
} from "lucide-react";
import "./LandingPage.css";

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

          <a href="#how-it-works" className="nav-item-link">
            How It Works
          </a>

          <Link to="/opportunities" className="nav-item-link">
            Explore Roles
          </Link>

          <Link to="/signup" className="nav-item-link">
            Hiring Partners
          </Link>
        </div>

        {/* Right: Slanted Brand Gold Wedge */}
        <div className="edumon-nav-right-wedge">
          <div className="wedge-actions">
            <button
              type="button"
              className="wedge-action-icon"
              title="Search opportunities"
              onClick={() => navigate("/opportunities")}
            >
              <Search size={19} strokeWidth={2.4} />
            </button>

            <Link
              to="/saved"
              className="wedge-action-icon"
              title="Saved & Matched Roles"
            >
              <ShoppingBag size={19} strokeWidth={2.4} />
            </Link>

            <Link to="/login" className="btn-login-register">
              Login / Register
            </Link>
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
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            How It Works
          </a>
          <Link
            to="/opportunities"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            Explore Roles
          </Link>
          <Link
            to="/signup"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            Hiring Partners
          </Link>
          <div className="mobile-drawer-footer">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="mobile-login-btn"
            >
              Login / Register
            </Link>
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
          SECTION: HOW IT WORKS (Compact Row)
          ========================================================================= */}
      <section id="how-it-works" className="how-it-works-section">
        <div className="how-it-works-container">
          <div className="how-it-works-row">
            <div className="how-it-works-item">
              <div className="how-it-works-icon-box">
                <Upload size={28} strokeWidth={2.2} />
              </div>
              <span className="how-it-works-label">Submit Evidence</span>
            </div>

            <div className="how-it-works-item">
              <div className="how-it-works-icon-box">
                <ShieldCheck size={28} strokeWidth={2.2} />
              </div>
              <span className="how-it-works-label">Get Verified</span>
            </div>

            <div className="how-it-works-item">
              <div className="how-it-works-icon-box">
                <Target size={28} strokeWidth={2.2} />
              </div>
              <span className="how-it-works-label">Match to Roles</span>
            </div>
          </div>
        </div>
      </section>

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
              Verifying real skills through evidence so employers can hire with confidence.
            </p>
          </div>

          {/* Grid of Columns Below */}
          <div className="wewire-footer-grid">
            {/* Column 1: Platform */}
            <div className="footer-col-links">
              <h4 className="footer-heading">Platform</h4>
              <Link to="/opportunities">Skill Verification</Link>
              <Link to="/opportunities">Evidence-Based Hiring</Link>
            </div>

            {/* Column 2: Industries */}
            <div className="footer-col-links">
              <h4 className="footer-heading">Industries</h4>
              <Link to="/opportunities">Fintech</Link>
              <Link to="/opportunities">Healthtech</Link>
              <Link to="/opportunities">E-Commerce</Link>
              <Link to="/opportunities">Payments</Link>
              <Link to="/opportunities">SaaS</Link>
            </div>

            {/* Column 3: Explore */}
            <div className="footer-col-links">
              <h4 className="footer-heading">Explore</h4>
              <Link to="/opportunities">Explore Roles</Link>
              <a href="#how-it-works">How It Works</a>
            </div>

            {/* Column 4: Company */}
            <div className="footer-col-links">
              <h4 className="footer-heading">Company</h4>
              <Link to="/signup">Hiring Partners</Link>
              <Link to="/signup">Get Verified</Link>
              <Link to="/login">Sign In</Link>
            </div>
          </div>

          <div className="footer-horizontal-divider" />

          <div className="footer-bottom-row">
            <div className="footer-copyright">
              &copy; {new Date().getFullYear()} MERIT-CORE. All Rights Reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
