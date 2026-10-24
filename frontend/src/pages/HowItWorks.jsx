import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import {
  Code2,
  ShieldCheck,
  CheckCircle2,
  Briefcase,
  ChevronDown,
  Mail,
  User,
  Building2,
  Menu,
  X,
  FileCode,
  Award,
  Layers,
} from "lucide-react";
import "./HowItWorks.css";

export default function HowItWorks() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  // State to track expanded FAQ item
  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? -1 : index);
  };

  const faqs = [
    {
      q: "What is proof-based hiring and how does it differ from traditional CVs?",
      a: "Traditional resumes rely on self-reported claims and unverified credentials that force employers to guess. Proof-based hiring requires members to submit real project repositories, capstones, and deployed applications as Skill Proof. The MERIT-CORE team reviews this evidence directly, so Hiring Partners see verified, evidence-backed skills — not just claims.",
    },
    {
      q: "Who evaluates and certifies candidate code evidence?",
      a: "The MERIT-CORE team reviews submitted Skill Proof directly, checking for authenticity, functionality, and real-world code quality. As the platform grows, we plan to expand this into a broader review network — but every review today is a genuine human evaluation, not an automated or outsourced process.",
    },
    {
      q: "Is MERIT-CORE free for candidates, students, and job seekers?",
      a: "Yes. Creating an account, completing your profile, submitting Skill Proof, and earning Verified Skill status is completely free for individual members, students, and graduates.",
    },
    {
      q: "What programming languages and technology stacks are supported?",
      a: "MERIT-CORE supports modern production stacks including JavaScript/TypeScript, React, Node.js, Python, PostgreSQL, Flutter, Go, Java, Docker, and Mobile Money API integrations. Candidates submit repositories demonstrating depth in frontend, backend, database design, and cloud architecture.",
    },
    {
      q: "How do hiring partners discover and evaluate candidates?",
      a: "Registered Hiring Partners can browse member profiles that have earned Verified Skill status, reviewing real project evidence instead of self-reported resumes. MERIT-CORE does not currently use automated matching — Hiring Partners evaluate and reach out to candidates directly based on verified skills relevant to their roles.",
    },
    {
      q: "How is candidate code privacy and intellectual property protected?",
      a: "Your project repositories and submitted work remain your intellectual property. Submissions are reviewed confidentially by the MERIT-CORE team. Your personal contact information is only shared with a Hiring Partner when you've registered and your profile is made visible to them — never without your knowledge.",
    },
  ];

  return (
    <div className="how-it-works-page">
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
          <Link to="/how-it-works" className="nav-item-link active">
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
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="mobile-nav-link"
          >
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
          HERO BANNER
          ========================================================================= */}
      <section className="hiw-hero">
        <div className="hiw-container">
          <span className="hiw-eyebrow">PROOF-FIRST VERIFICATION</span>
          <h1 className="hiw-title">How MERIT-CORE Works</h1>
          <p className="hiw-subtitle">
            A transparent 4-stage pipeline connecting authenticated code evidence
            to high-conviction hiring decisions. No guesswork, no exaggerated CVs.
          </p>
        </div>
      </section>

      {/* =========================================================================
          SECTION: 4-STAGE PROCESS OVERVIEW
          ========================================================================= */}
      <section className="hiw-process-section">
        <div className="hiw-container">
          <div className="hiw-section-header">
            <span className="hiw-tag">THE VERIFICATION PIPELINE</span>
            <h2>Four Steps from Code to Career</h2>
            <p>
              A clear path from building real work to getting discovered by hiring partners.
            </p>
          </div>

          <div className="hiw-steps-grid">
            {/* Step 1 */}
            <div className="hiw-step-card">
              <div className="hiw-step-number">01</div>
              <div className="hiw-step-icon">
                <FileCode size={26} />
              </div>
              <h3>1. Create Your Profile</h3>
              <p>
                Members complete a short survey covering their background, skillset, and qualifications — then link real code repositories, capstone projects, or deployed systems as Skill Proof.
              </p>
              <div className="hiw-step-pill">
                <Code2 size={13} />
                <span>Real Code • No Self-Claimed CVs</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="hiw-step-card">
              <div className="hiw-step-number">02</div>
              <div className="hiw-step-icon">
                <ShieldCheck size={26} />
              </div>
              <h3>2. Skill Proof Review</h3>
              <p>
                The MERIT-CORE team reviews submitted Skill Proof for authenticity, code quality, and real‑world functionality. No self‑claimed skills — only evidence.
              </p>
              <div className="hiw-step-pill">
                <ShieldCheck size={13} />
                <span>Human Reviewed • Authenticity Checked</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="hiw-step-card">
              <div className="hiw-step-number">03</div>
              <div className="hiw-step-icon">
                <Award size={26} />
              </div>
              <h3>3. Earn Verified Skill Status</h3>
              <p>
                Approved Skill Proof earns a Verified Skill badge on the member's profile, giving Hiring Partners clear, evidence‑backed confirmation of real ability.
              </p>
              <div className="hiw-step-pill">
                <CheckCircle2 size={13} />
                <span>Verified Skill Badge • Profile Boost</span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="hiw-step-card">
              <div className="hiw-step-number">04</div>
              <div className="hiw-step-icon">
                <Briefcase size={26} />
              </div>
              <h3>4. Hiring Partner Discovery</h3>
              <p>
                Registered Hiring Partners browse verified member profiles to identify candidates whose proven skills match their roles.
              </p>
              <div className="hiw-step-pill">
                <Layers size={13} />
                <span>Curated Discovery • Real Profiles Only</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION: FREQUENTLY ASKED QUESTIONS (FAQs)
          ========================================================================= */}
      <section id="faq" className="hiw-faq-section">
        <div className="hiw-container">
          <div className="hiw-section-header">
            <span className="hiw-tag">FAQS</span>
            <h2>Frequently Asked Questions</h2>
            <p>
              Everything you need to know about skill verification, rubrics, and employer matching.
            </p>
          </div>

          <div className="hiw-faq-list">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className={`hiw-faq-item ${isOpen ? "open" : ""}`}
                >
                  <button
                    type="button"
                    className="hiw-faq-question"
                    onClick={() => toggleFaq(index)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={20}
                      className={`hiw-faq-chevron ${isOpen ? "rotate" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="hiw-faq-answer">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION: FINAL CALL TO ACTION
          ========================================================================= */}
      <section className="final-cta-section">
        <div className="final-cta-container">
          <h2 className="final-cta-heading">Ready to get verified on merit?</h2>
          <p className="final-cta-subtext">
            Join MERIT-CORE today. Let your verifiable work open doors to top hiring partners.
          </p>
          <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap", marginTop: "24px" }}>
            <Link to="/signup" className="btn-primary-gold">
              Create Candidate Account
            </Link>
            <Link to="/signup" className="btn-secondary-outline">
              Partner as Employer
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FOOTER (2-Tier Clean Structure)
          ========================================================================= */}
      <footer className="landing-footer">
        <div className="landing-footer-container">
          <div className="wewire-footer-top">
            <div className="footer-logo-box">
              <Logo height={44} href="/" />
            </div>
            <p className="wewire-footer-tagline">
              Proof-based hiring and verified skill certification for industry.
            </p>
          </div>

          <div className="footer-horizontal-divider"></div>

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
            aria-labelledby="hiw-register-title"
          >
            <div className="landing-modal-header">
              <div>
                <h2 id="hiw-register-title" className="landing-modal-title">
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
