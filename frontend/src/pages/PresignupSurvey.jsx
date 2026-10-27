import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api";
import Logo from "../components/Logo";
import { Check, ArrowRight, ArrowLeft } from "lucide-react";

const SESSION_STORAGE_KEY = "meritCorePresignupSession";

// Stable, machine-friendly slugs for the survey answers (the backend stores
// them as plain text with no CHECK constraint).
const STATUS_OPTIONS = [
  { value: "student", label: "Student" },
  { value: "looking_for_work", label: "Looking for work" },
  { value: "employed_seeking_better_role", label: "Employed, want a better role" },
  { value: "freelance", label: "Freelance" },
];

const CHALLENGE_OPTIONS = [
  { value: "no_formal_credentials", label: "No formal credentials" },
  { value: "no_work_experience", label: "No work experience" },
  { value: "employers_distrust_self_claims", label: "Employers don't trust self-claims" },
  { value: "other", label: "Other" },
];

// Reuse (or create) an anonymous session id so a drop-off can be resumed.
function getOrCreateSessionId() {
  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;

    const created =
      window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    window.localStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  }
}

export default function PresignupSurvey() {
  const navigate = useNavigate();
  const [sessionId] = useState(getOrCreateSessionId);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState("");
  const [challenge, setChallenge] = useState("");
  const [referralSource, setReferralSource] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const totalSteps = 3;

  const optionStyle = (active) => ({
    width: "100%",
    minHeight: "56px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    padding: "14px 16px",
    borderRadius: "16px",
    border: `1.5px solid ${active ? "var(--mc-color-brand)" : "var(--mc-color-border)"}`,
    background: active ? "var(--mc-color-brand-light)" : "var(--mc-color-surface)",
    color: "var(--mc-color-text)",
    fontSize: "15px",
    fontWeight: 600,
    textAlign: "left",
    cursor: "pointer",
    transition: "all 120ms ease",
  });

  const primaryButtonStyle = (disabled) => ({
    width: "100%",
    minHeight: "48px",
    background: "var(--mc-color-brand)",
    color: "#ffffff",
    border: "none",
    padding: "14px",
    borderRadius: "var(--mc-radius-pill)",
    fontSize: "15px",
    fontWeight: 700,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    boxShadow: "0 6px 18px rgba(20, 50, 92, 0.25)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  });

  const ghostButtonStyle = {
    minHeight: "48px",
    padding: "14px 18px",
    background: "transparent",
    border: "1px solid var(--mc-color-border-subtle)",
    borderRadius: "var(--mc-radius-pill)",
    fontSize: "14px",
    fontWeight: 700,
    color: "var(--mc-color-text-muted)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  };

  const handleNext = () => {
    setError("");
    if (step === 0 && !status) {
      setError("Please choose the option that best describes you.");
      return;
    }
    if (step === 1 && !challenge) {
      setError("Please choose your biggest challenge.");
      return;
    }
    setStep((current) => Math.min(current + 1, totalSteps - 1));
  };

  const handleBack = () => {
    setError("");
    setStep((current) => Math.max(current - 1, 0));
  };

  const handleSubmit = async () => {
    setError("");
    try {
      setLoading(true);
      const res = await apiFetch("/presignup-survey", {
        method: "POST",
        body: JSON.stringify({
          anonymous_session_id: sessionId,
          status,
          challenge,
          referral_source: referralSource.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not save your answers. Please try again.");
      }

      navigate("/signup");
    } catch (err) {
      console.error("Pre-signup survey error:", err);
      setError(err.message || "Could not save your answers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--mc-color-background)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "520px",
          background: "var(--mc-color-surface)",
          borderRadius: "28px",
          padding: "32px 28px",
          border: "1px solid var(--mc-color-border)",
          boxShadow: "var(--mc-shadow-card)",
        }}
      >
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{ marginBottom: "12px" }}>
            <Logo height={52} href="/" />
          </div>
          <p style={{ fontSize: "13px", color: "var(--mc-color-text-muted)", margin: 0, fontWeight: 600 }}>
            Step {step + 1} of {totalSteps}
          </p>
        </div>

        {/* Progress bar */}
        <div style={{ display: "flex", gap: "6px", marginBottom: "24px" }}>
          {Array.from({ length: totalSteps }).map((_, index) => (
            <div
              key={index}
              style={{
                flex: 1,
                height: "5px",
                borderRadius: "9999px",
                background:
                  index <= step ? "var(--mc-color-brand)" : "var(--mc-color-border)",
                transition: "background 150ms ease",
              }}
            />
          ))}
        </div>

        {error && (
          <div
            role="alert"
            style={{
              padding: "12px 14px",
              background: "var(--mc-color-error-bg)",
              border: "1px solid #fecaca",
              borderRadius: "12px",
              color: "#b91c1c",
              fontSize: "13px",
              marginBottom: "18px",
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        )}

        {/* Step 1 — Current status */}
        {step === 0 && (
          <div>
            <h1 style={{ fontSize: "21px", fontWeight: 800, color: "var(--mc-color-text)", margin: "0 0 4px" }}>
              What describes you best?
            </h1>
            <p style={{ fontSize: "14px", color: "var(--mc-color-text-muted)", margin: "0 0 18px" }}>
              This helps us tailor your MERIT-CORE experience.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={status === option.value}
                  onClick={() => setStatus(option.value)}
                  style={optionStyle(status === option.value)}
                >
                  <span>{option.label}</span>
                  {status === option.value && <Check size={18} color="var(--mc-color-brand)" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2 — Biggest challenge */}
        {step === 1 && (
          <div>
            <h1 style={{ fontSize: "21px", fontWeight: 800, color: "var(--mc-color-text)", margin: "0 0 4px" }}>
              What&apos;s your biggest challenge proving your skills?
            </h1>
            <p style={{ fontSize: "14px", color: "var(--mc-color-text-muted)", margin: "0 0 18px" }}>
              Pick the one that fits best.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {CHALLENGE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={challenge === option.value}
                  onClick={() => setChallenge(option.value)}
                  style={optionStyle(challenge === option.value)}
                >
                  <span>{option.label}</span>
                  {challenge === option.value && <Check size={18} color="var(--mc-color-brand)" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3 — Referral source (optional) */}
        {step === 2 && (
          <div>
            <h1 style={{ fontSize: "21px", fontWeight: 800, color: "var(--mc-color-text)", margin: "0 0 4px" }}>
              How did you hear about MERIT-CORE?
            </h1>
            <p style={{ fontSize: "14px", color: "var(--mc-color-text-muted)", margin: "0 0 18px" }}>
              Optional — but it helps us a lot.
            </p>
            <input
              type="text"
              value={referralSource}
              onChange={(e) => setReferralSource(e.target.value)}
              placeholder="e.g. Friend, LinkedIn, Campus event"
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: "16px",
                border: "1px solid var(--mc-color-border-subtle)",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
                background: "var(--mc-color-surface)",
                minHeight: "48px",
              }}
            />
          </div>
        )}

        {/* Actions — one primary action per screen */}
        <div style={{ display: "flex", gap: "10px", marginTop: "24px" }}>
          {step > 0 && (
            <button type="button" onClick={handleBack} style={ghostButtonStyle} disabled={loading}>
              <ArrowLeft size={16} />
              Back
            </button>
          )}

          {step < totalSteps - 1 ? (
            <button type="button" onClick={handleNext} style={{ ...primaryButtonStyle(false), flex: 1 }}>
              Continue
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              style={{ ...primaryButtonStyle(loading), flex: 1 }}
            >
              {loading ? "Saving..." : "Finish & Sign Up"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
