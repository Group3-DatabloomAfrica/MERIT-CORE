import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import {
  Mail,
  User,
  Building2,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import "./ContactUs.css";

export default function ContactUs() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    jobTitle: "",
    hearAboutUs: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Backend /api/contact expects { name, email, message }
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
        }),
      });

      const data = await res.json();

      if (res.status === 201) {
        setSuccess(true);
        setFormData({
          name: "",
          email: "",
          jobTitle: "",
          hearAboutUs: "",
          message: "",
        });
      } else {
        setError(data.message || "Failed to submit message. Please try again.");
      }
    } catch (err) {
      setError("Network error while sending message. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="contact-page">
      {/* =========================================================================
          TOP NAVBAR
          ========================================================================= */}
      <header className="edumon-navbar">
        <div className="edumon-nav-left">
          <Logo height={44} href="/" />
        </div>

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

        <div className="edumon-nav-right-wedge">
          <div className="wedge-actions">
            <Link
              to="/contact"
              className="wedge-action-icon active"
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

        <button
          type="button"
          className="mobile-hamburger-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
            Home
          </Link>
          <Link to="/how-it-works" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
            How It Works
          </Link>
          <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
            Hiring Partners
          </Link>
          <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link active">
            Contact Us
          </Link>
          <div className="mobile-drawer-footer">
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="mobile-login-btn">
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
          HERO SECTION
          ========================================================================= */}
      <section className="contact-hero">
        <div className="contact-hero-container">
          <span className="contact-eyebrow">REACH OUT TO MERIT-CORE</span>
          <h1 className="contact-headline">Get in Touch</h1>
          <p className="contact-subheadline">
            Have a question about MERIT-CORE? We&apos;d love to hear from you.
          </p>
        </div>
      </section>

      {/* =========================================================================
          MAIN CONTACT SECTION
          ========================================================================= */}
      <main className="contact-main">
        <div className="contact-content-container">
          {/* Direct Email Block */}
          <div className="contact-direct-card">
            <div className="contact-direct-icon">
              <Mail size={22} />
            </div>
            <div className="contact-direct-details">
              <span className="contact-direct-label">Email us directly</span>
              <a
                href="mailto:adinkrahkwesi905@gmail.com"
                className="contact-direct-link"
              >
                adinkrahkwesi905@gmail.com
              </a>
            </div>
          </div>

          {/* Contact Form Card */}
          <div className="contact-form-card">
            {success ? (
              <div className="contact-success-state">
                <div className="contact-success-badge">
                  <CheckCircle2 size={36} />
                </div>
                <h2>Thanks — we&apos;ll get back to you soon.</h2>
                <p>
                  Your message has been received by the MERIT-CORE team and a notification
                  has been routed to our direct inbox.
                </p>
                <button
                  type="button"
                  className="btn-send-another"
                  onClick={() => setSuccess(false)}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form-body">
                {error && (
                  <div className="contact-error-alert" role="alert">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                )}

                {/* 1. Name */}
                <div className="contact-input-group">
                  <label htmlFor="contact-name">
                    Name <span className="required-star">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Kwame Mensah"
                    className="contact-input"
                  />
                </div>

                {/* 2. Email */}
                <div className="contact-input-group">
                  <label htmlFor="contact-email">
                    Email <span className="required-star">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="kwame@example.com"
                    className="contact-input"
                  />
                </div>

                {/* 3. Job Title (optional) */}
                <div className="contact-input-group">
                  <label htmlFor="contact-job-title">Job Title (optional)</label>
                  <input
                    id="contact-job-title"
                    type="text"
                    value={formData.jobTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, jobTitle: e.target.value })
                    }
                    placeholder="e.g. Senior Software Engineer / Hiring Lead"
                    className="contact-input"
                  />
                </div>

                {/* 4. How did you hear about us? (optional) */}
                <div className="contact-input-group">
                  <label htmlFor="contact-source">
                    How did you hear about us? (optional)
                  </label>
                  <select
                    id="contact-source"
                    value={formData.hearAboutUs}
                    onChange={(e) =>
                      setFormData({ ...formData, hearAboutUs: e.target.value })
                    }
                    className="contact-input contact-select"
                  >
                    <option value="">Select an option</option>
                    <option value="Google Search">Google Search</option>
                    <option value="Social Media">Social Media</option>
                    <option value="University/School">University/School</option>
                    <option value="Friend or Colleague">Friend or Colleague</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Event or Workshop">Event or Workshop</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* 5. Message */}
                <div className="contact-input-group">
                  <label htmlFor="contact-message">
                    Message <span className="required-star">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="Tell us what you'd like to discuss..."
                    className="contact-input contact-textarea"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="contact-submit-btn"
                >
                  {loading ? "Sending..." : "Submit Message"}
                </button>
              </form>
            )}
          </div>

          {/* FAQ Teaser */}
          <div className="contact-faq-teaser">
            <HelpCircle size={18} className="contact-faq-icon" />
            <span>
              Have more questions?{" "}
              <Link to="/how-it-works#faq" className="contact-faq-link">
                Check our FAQ &rarr;
              </Link>
            </span>
          </div>
        </div>
      </main>

      {/* =========================================================================
          FOOTER (Columns: Services, Industries, Company)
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

          {/* 3-Column Footer Grid */}
          <div className="contact-footer-grid">
            {/* Column 1: Services */}
            <div className="contact-footer-col">
              <h4 className="contact-footer-heading">Services</h4>
              <ul className="contact-footer-list">
                <li>Skill Verification</li>
                <li>Evidence-Based Hiring</li>
              </ul>
            </div>

            {/* Column 2: Industries */}
            <div className="contact-footer-col">
              <h4 className="contact-footer-heading">Industries</h4>
              <ul className="contact-footer-list">
                <li>Fintech</li>
                <li>Healthtech</li>
                <li>E-Commerce</li>
                <li>Payments</li>
                <li>SaaS</li>
              </ul>
            </div>

            {/* Column 3: Company */}
            <div className="contact-footer-col">
              <h4 className="contact-footer-heading">Company</h4>
              <ul className="contact-footer-list">
                <li>
                  <Link to="/" className="contact-footer-link">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="contact-footer-link">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="contact-footer-link">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-horizontal-divider"></div>

          {/* Bottom Copyright Block */}
          <div className="wewire-footer-bottom">
            <span className="footer-copyright">
              &copy; {new Date().getFullYear()} MERIT-CORE. All rights reserved.
            </span>
          </div>
        </div>
      </footer>

      {/* =========================================================================
          REGISTER MODAL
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
            aria-labelledby="contact-register-title"
          >
            <div className="landing-modal-header">
              <div>
                <h2 id="contact-register-title" className="landing-modal-title">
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
