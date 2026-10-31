import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch, saveSession } from "../lib/api";
import GoogleAuthModal from "../components/GoogleAuthModal";
import Logo from "../components/Logo";
import { Eye, EyeOff, ShieldCheck, Sparkles, Check } from "lucide-react";

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("member");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [signupVerificationStep, setSignupVerificationStep] = useState(false);
  const [signupVerificationEmail, setSignupVerificationEmail] = useState("");
  const [signupVerificationCode, setSignupVerificationCode] = useState("");

  const routeUserByRole = (targetRole) => {
    if (targetRole === "university_admin") {
      navigate("/university", { replace: true });
    } else if (
      targetRole === "hiring_partner" ||
      targetRole === "employer" ||
      targetRole === "company_admin"
    ) {
      navigate("/provider", { replace: true });
    } else if (targetRole === "platform_admin") {
      navigate("/admin", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (signupVerificationStep) {
      // Step 2: verify the signup code
      try {
        setLoading(true);
        const response = await apiFetch("/auth/verify-signup-code", {
          method: "POST",
          body: JSON.stringify({ email: signupVerificationEmail, code: signupVerificationCode }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Invalid verification code.");
        saveSession(data);
        routeUserByRole(data.user?.role || role);
        setSignupVerificationStep(false);
        setSignupVerificationCode("");
        setSignupVerificationEmail("");
      } catch (err) {
        setError(err.message || "Failed to verify signup code.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // Step 1: register and request verification code
    if (!agreeTerms) {
      setError("Please agree to the Terms & Conditions to create an account.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    try {
      setLoading(true);
      const res = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          password,
          role,
          organization_name: organizationName.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Registration failed. Please try again.");
      }

      if (data.requiresVerification) {
        setSignupVerificationEmail(email.trim());
        setSignupVerificationStep(true);
      } else {
        saveSession(data);
        routeUserByRole(data.user?.role || role);
      }
    } catch (err) {
      console.error("Signup error:", err);
      setError(err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8f9fe",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "480px",
          background: "#ffffff",
          borderRadius: "28px",
          padding: "36px 32px",
          border: "1px solid #e8ecf8",
          boxShadow: "0 18px 48px rgba(20, 50, 92, 0.08)",
        }}
      >
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          <div style={{ marginBottom: "14px" }}>
            <Logo height={56} href="/" />
          </div>
          <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#0e1326", margin: "2px 0 6px" }}>
            Create Account
          </h1>
          <p style={{ fontSize: "14px", color: "#7882a4", margin: 0 }}>
            Fill your information below or register with Google
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: "12px 14px",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "12px",
              color: "#b91c1c",
              fontSize: "13px",
              marginBottom: "18px",
              fontWeight: "600",
            }}
            role="alert"
          >
            {error}
          </div>
        )}

        {/* Persona Segment Tabs */}
        <div
          style={{
            display: "flex",
            background: "#f8f9fe",
            padding: "4px",
            borderRadius: "9999px",
            border: "1px solid #e8ecf8",
            gap: "4px",
            marginBottom: "20px",
          }}
        >
          {[
            { id: "member", label: "Member" },
            { id: "hiring_partner", label: "Hiring Partner" },
            { id: "university_admin", label: "University Admin" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRole(item.id)}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: "9999px",
                border: "none",
                fontSize: "12px",
                fontWeight: "700",
                background: role === item.id ? "#14325C" : "transparent",
                color: role === item.id ? "#ffffff" : "#7882a4",
                cursor: "pointer",
                transition: "all 120ms ease",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {signupVerificationStep ? (
          <>
            {/* Verification Code Form */}
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}
                >
                  Verification Code
                </label>
                <p style={{ fontSize: "13px", color: "#7882a4", marginBottom: "12px" }}>
                  A 6-digit code has been sent to <strong>{signupVerificationEmail}</strong>. Enter it below to complete your account.
                </p>
                <input
                  id="verification-code"
                  type="text"
                  maxLength="6"
                  required
                  value={signupVerificationCode}
                  onChange={(e) => setSignupVerificationCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    borderRadius: "9999px",
                    border: "1px solid #d6ddf3",
                    fontSize: "18px",
                    fontWeight: "700",
                    letterSpacing: "4px",
                    outline: "none",
                    boxSizing: "border-box",
                    background: "#fbfcfe",
                    textAlign: "center",
                    transition: "border-color 150ms ease",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#14325C")}
                  onBlur={(e) => (e.target.style.borderColor = "#d6ddf3")}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  background: "#14325C",
                  color: "#ffffff",
                  border: "none",
                  padding: "14px",
                  borderRadius: "9999px",
                  fontSize: "15px",
                  fontWeight: "700",
                  cursor: "pointer",
                  boxShadow: "0 6px 18px rgba(20, 50, 92, 0.35)",
                  marginTop: "12px",
                  transition: "transform 150ms ease, background 150ms ease",
                }}
              >
                {loading ? "Verifying..." : "Verify Code & Create Account"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSignupVerificationStep(false);
                  setSignupVerificationEmail("");
                  setSignupVerificationCode("");
                }}
                style={{
                  width: "100%",
                  marginTop: "10px",
                  padding: "12px",
                  background: "transparent",
                  border: "1px solid #d6ddf3",
                  borderRadius: "9999px",
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "#7882a4",
                  cursor: "pointer",
                  transition: "all 150ms ease",
                }}
              >
                Use a different email
              </button>
            </form>
          </>
        ) : (
          <>
            {/* Signup Form */}
            <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "14px" }}>
            <label
              style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}
            >
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Kwame Mensah"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "9999px",
                border: "1px solid #d6ddf3",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
                background: "#fbfcfe",
              }}
            />
          </div>

          {role !== "member" && (
            <div style={{ marginBottom: "14px" }}>
              <label
                style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}
              >
                {role === "university_admin" ? "University / Institution" : "Company / Organization"}
              </label>
              <input
                type="text"
                required
                placeholder={
                  role === "university_admin"
                    ? "e.g. Kwame Nkrumah University of Science and Technology"
                    : "e.g. Hubtel Ghana or Zeepay"
                }
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: "9999px",
                  border: "1px solid #d6ddf3",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box",
                  background: "#fbfcfe",
                }}
              />
            </div>
          )}

          <div style={{ marginBottom: "14px" }}>
            <label
              style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}
            >
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="e.g. kwame@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "9999px",
                border: "1px solid #d6ddf3",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
                background: "#fbfcfe",
              }}
            />
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label
              style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 42px 12px 16px",
                  borderRadius: "9999px",
                  border: "1px solid #d6ddf3",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box",
                  background: "#fbfcfe",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#7882a4",
                  display: "flex",
                  alignItems: "center",
                  padding: 0,
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Agree with Terms Checkbox */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "20px",
              cursor: "pointer",
            }}
            onClick={() => setAgreeTerms(!agreeTerms)}
          >
            <div
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "6px",
                border: `2px solid ${agreeTerms ? "#14325C" : "#d6ddf3"}`,
                background: agreeTerms ? "#14325C" : "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 120ms ease",
                flexShrink: 0,
              }}
            >
              {agreeTerms && <Check size={14} color="#ffffff" strokeWidth={3} />}
            </div>
            <span style={{ fontSize: "13px", color: "#525c76" }}>
              Agree with{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTermsModalOpen(true);
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#14325C",
                  fontWeight: "700",
                  cursor: "pointer",
                  padding: 0,
                  textDecoration: "underline",
                }}
              >
                Terms & Conditions
              </button>
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              background: "#14325C",
              color: "#ffffff",
              border: "none",
              padding: "14px",
              borderRadius: "9999px",
              fontSize: "15px",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 6px 18px rgba(20, 50, 92, 0.35)",
              transition: "transform 150ms ease",
            }}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>
          </>
        )}

        {/* Divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            margin: "24px 0 18px",
            color: "#7882a4",
            fontSize: "12px",
            textTransform: "uppercase",
            fontWeight: "700",
            letterSpacing: "0.5px",
          }}
        >
          <div style={{ flex: 1, height: "1px", background: "#e8ecf8" }}></div>
          <span>Or sign up with</span>
          <div style={{ flex: 1, height: "1px", background: "#e8ecf8" }}></div>
        </div>

        {/* Sign up with Google button */}
        <button
          type="button"
          onClick={() => setGoogleModalOpen(true)}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            padding: "12px",
            borderRadius: "9999px",
            border: "1px solid #d6ddf3",
            background: "#ffffff",
            color: "#0e1326",
            fontSize: "14px",
            fontWeight: "700",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
            transition: "all 150ms ease",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Sign up with Google</span>
        </button>

        <p style={{ textAlign: "center", fontSize: "14px", color: "#7882a4", marginTop: "22px", marginBottom: 0 }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#14325C", fontWeight: "700", textDecoration: "none" }}>
            Sign In
          </Link>
        </p>
      </div>

      {/* Google Auth Modal */}
      <GoogleAuthModal
        isOpen={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        initialRole={role}
      />

      {/* Terms & Conditions Modal */}
      {termsModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(14, 19, 38, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 9999,
          }}
          onClick={() => setTermsModalOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "460px",
              background: "#ffffff",
              borderRadius: "24px",
              padding: "28px",
              maxHeight: "80vh",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: "0 0 12px" }}>
              Terms & Conditions
            </h3>
            <div style={{ fontSize: "13px", color: "#525c76", lineHeight: "1.6" }}>
              <p>
                <strong>1. Verified Skills & Proof Integrity:</strong> Members agree that all code
                repositories, capstones, and project proof submitted are authentic works.
              </p>
              <p>
                <strong>2. Consent-Based Access:</strong> Employers and hiring partners may only contact
                candidates who have explicitly opted in or applied to posted roles.
              </p>
              <p>
                <strong>3. University Endorsement:</strong> Institutional verifiers validate skills
                impartially according to practical rubric standards.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTermsModalOpen(false)}
              style={{
                width: "100%",
                marginTop: "18px",
                padding: "12px",
                background: "#14325C",
                color: "#ffffff",
                border: "none",
                borderRadius: "9999px",
                fontWeight: "700",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              I Understand
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
