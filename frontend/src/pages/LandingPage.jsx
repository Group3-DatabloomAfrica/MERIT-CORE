import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import {
  CheckCircle2,
  ShieldCheck,
  Code2,
  CreditCard,
  BarChart3,
  Palette,
  Cloud,
  ChevronDown,
  Search,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";
import {
  FaFacebookF,
  FaXTwitter,
  FaLinkedinIn,
  FaYoutube,
} from "react-icons/fa6";
import "./LandingPage.css";

export default function LandingPage() {
  const navigate = useNavigate();
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [coursesOpen, setCoursesOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="landing-page">
      {/* =========================================================================
          TOP NAVBAR (Pure White Surface with Slanted Brand Gold Accent)
          ========================================================================= */}
      <header className="edumon-navbar">
        {/* Left: Brand Logo + "All Categories" Pill */}
        <div className="edumon-nav-left">
          <Logo height={44} href="/" />

          <div className="categories-pill-container">
            <button
              type="button"
              className="categories-pill-btn"
              onClick={() => {
                setCategoriesOpen(!categoriesOpen);
                setCoursesOpen(false);
                setPagesOpen(false);
              }}
              aria-expanded={categoriesOpen}
            >
              <span>All Categories</span>
              <ChevronDown
                size={14}
                className={`chevron-icon ${categoriesOpen ? "rotated" : ""}`}
              />
            </button>

            {categoriesOpen && (
              <div className="categories-dropdown-menu">
                <Link to="/opportunities" onClick={() => setCategoriesOpen(false)}>
                  <Code2 size={15} style={{ marginRight: "8px", verticalAlign: "-2px" }} />
                  Software Engineering
                </Link>
                <Link to="/opportunities" onClick={() => setCategoriesOpen(false)}>
                  <CreditCard size={15} style={{ marginRight: "8px", verticalAlign: "-2px" }} />
                  Fintech &amp; Payments
                </Link>
                <Link to="/opportunities" onClick={() => setCategoriesOpen(false)}>
                  <BarChart3 size={15} style={{ marginRight: "8px", verticalAlign: "-2px" }} />
                  Data &amp; Analytics
                </Link>
                <Link to="/opportunities" onClick={() => setCategoriesOpen(false)}>
                  <Palette size={15} style={{ marginRight: "8px", verticalAlign: "-2px" }} />
                  Product &amp; Design
                </Link>
                <Link to="/opportunities" onClick={() => setCategoriesOpen(false)}>
                  <Cloud size={15} style={{ marginRight: "8px", verticalAlign: "-2px" }} />
                  Cloud &amp; DevOps
                </Link>
                <div className="dropdown-divider" />
                <Link
                  to="/opportunities"
                  className="dropdown-view-all"
                  onClick={() => setCategoriesOpen(false)}
                >
                  View All Roles &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Center: Navigation Links (Pure White background, dark text) */}
        <div className="edumon-nav-center" role="navigation" aria-label="Main navigation">
          <Link to="/" className="nav-item-link">
            Home <ChevronDown size={13} className="nav-chevron" />
          </Link>

          {/* Courses / Roles Dropdown */}
          <div className="nav-dropdown-wrapper">
            <button
              type="button"
              className="nav-item-btn"
              onClick={() => {
                setCoursesOpen(!coursesOpen);
                setCategoriesOpen(false);
                setPagesOpen(false);
              }}
            >
              Courses <ChevronDown size={13} className="nav-chevron" />
            </button>
            {coursesOpen && (
              <div className="nav-sub-menu">
                <Link to="/opportunities" onClick={() => setCoursesOpen(false)}>
                  All Courses &amp; Roles
                </Link>
                <Link to="/opportunities" onClick={() => setCoursesOpen(false)}>
                  Capstone Verified
                </Link>
                <Link to="/opportunities" onClick={() => setCoursesOpen(false)}>
                  Fintech Specialization
                </Link>
              </div>
            )}
          </div>

          {/* Pages Dropdown */}
          <div className="nav-dropdown-wrapper">
            <button
              type="button"
              className="nav-item-btn"
              onClick={() => {
                setPagesOpen(!pagesOpen);
                setCategoriesOpen(false);
                setCoursesOpen(false);
              }}
            >
              Pages <ChevronDown size={13} className="nav-chevron" />
            </button>
            {pagesOpen && (
              <div className="nav-sub-menu">
                <Link to="/opportunities" onClick={() => setPagesOpen(false)}>
                  Explore Opportunities
                </Link>
                <Link to="/opportunities" onClick={() => setPagesOpen(false)}>
                  Verified Skills Audit
                </Link>
                <Link to="/signup" onClick={() => setPagesOpen(false)}>
                  Partner Portal
                </Link>
              </div>
            )}
          </div>

          <Link to="/opportunities" className="nav-item-link">
            Blog
          </Link>

          <Link to="/signup" className="nav-item-link">
            Contact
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
              className="wedge-action-icon badge-wrapper"
              title="Saved & Matched Roles"
            >
              <ShoppingBag size={19} strokeWidth={2.4} />
              <span className="wedge-notification-badge">3</span>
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
          <Link
            to="/opportunities"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            Courses / Explore Roles
          </Link>
          <Link
            to="/opportunities"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            Blog
          </Link>
          <Link
            to="/signup"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
            Contact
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
          SECTION: FOOTER (turntabl layout, brand colors)
          ========================================================================= */}
      <footer className="landing-footer">
        <div className="landing-footer-grid">
          {/* Column 1: Brand & Socials */}
          <div className="footer-col-brand">
            <div className="footer-logo-box">
              <Logo height={44} href="/" />
            </div>
            <p className="footer-brand-desc">
              Innovative skill verification and proof-based hiring connecting top talent with industry.
            </p>
            <div className="footer-social-row">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="Facebook"
              >
                <FaFacebookF size={14} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="X (Twitter)"
              >
                <FaXTwitter size={14} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="YouTube"
              >
                <FaYoutube size={14} />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn size={14} />
              </a>
            </div>
          </div>

          {/* Column 2: Services */}
          <div className="footer-col-links">
            <h4 className="footer-heading">Services</h4>
            <Link to="/opportunities">Skill Verification</Link>
            <Link to="/opportunities">Evidence Auditing</Link>
            <Link to="/opportunities">Explainable Matching</Link>
            <Link to="/opportunities">Enterprise Hiring</Link>
            <Link to="/opportunities">Direct Sourcing</Link>
            <Link to="/opportunities">Capstone Validation</Link>
          </div>

          {/* Column 3: Industries */}
          <div className="footer-col-links">
            <h4 className="footer-heading">Industries</h4>
            <Link to="/opportunities">Financial Services</Link>
            <Link to="/opportunities">Fintech &amp; Payments</Link>
            <Link to="/opportunities">Software &amp; SaaS</Link>
            <Link to="/opportunities">Healthtech</Link>
            <Link to="/opportunities">E-Commerce &amp; Retail</Link>
            <Link to="/opportunities">Data &amp; Cloud</Link>
          </div>

          {/* Column 4: Company */}
          <div className="footer-col-links">
            <h4 className="footer-heading">Company</h4>
            <Link to="/opportunities">About Us</Link>
            <Link to="/opportunities">Our Platform</Link>
            <Link to="/opportunities">Careers</Link>
            <Link to="/signup">Hiring Partners</Link>
            <Link to="/signup">Contact</Link>
          </div>

          {/* Column 5: Contact Us */}
          <div className="footer-col-contact">
            <h4 className="footer-heading">Contact Us</h4>
            <div className="footer-contact-item">
              <strong>Email :</strong>{" "}
              <a href="mailto:support@meritcore.com">support@meritcore.com</a>
            </div>
            <div className="footer-contact-item">
              <strong>Office (Ghana):</strong>
              <span>Sonnidom House, Mile 7, Achimota, Accra, Ghana</span>
            </div>
            <div className="footer-contact-item">
              <strong>Office (UK):</strong>
              <span>20 Wenlock Road, London, N1 7GU</span>
            </div>
          </div>
        </div>

        <div className="footer-horizontal-divider" />

        <div className="footer-bottom-row">
          <div className="footer-copyright">
            &copy; {new Date().getFullYear()} MERIT-CORE. All Rights Reserved.
          </div>
          <div className="footer-legal-links">
            <Link to="/signup">Privacy Policy</Link>
            <Link to="/signup">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
