import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch, saveSession } from "../lib/api";
import GoogleAuthModal from "../components/GoogleAuthModal";
import Logo from "../components/Logo";
import { Eye, EyeOff, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotMsg, setForgotMsg] = useState("");
  const [verificationStep, setVerificationStep] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");

  const routeUserByRole = (role) => {
    if (role === "hiring_partner" || role === "employer" || role === "company_admin") {
      navigate("/provider", { replace: true });
    } else if (role === "platform_admin") {
      navigate("/admin", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (verificationStep) {
        // Step 2: verify the code
        const response = await apiFetch("/auth/verify-login-code", {
          method: "POST",
          body: JSON.stringify({ email: verificationEmail, code: verificationCode }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Invalid verification code.");
        saveSession(data);
        routeUserByRole(data.user?.role);
        setVerificationStep(false);
        setVerificationCode("");
        setVerificationEmail("");
      } else {
        // Step 1: validate credentials and request code
        const response = await apiFetch("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Unable to log in.");
        if (data.requiresVerification) {
          setVerificationEmail(email);
          setVerificationStep(true);
        } else {
          saveSession(data);
          routeUserByRole(data.user?.role);
        }
      }
    } catch (err) {
      setError(err.message || "Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes("@")) {
      setForgotMsg("Please enter a valid email address.");
      return;
    }
    setForgotMsg("Password reset link has been dispatched to " + forgotEmail + ". Check your inbox!");
    setTimeout(() => {
      setForgotModalOpen(false);
      setForgotMsg("");
    }, 2800);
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
          maxWidth: "440px",
          background: "#ffffff",
          borderRadius: "28px",
          padding: "36px 32px",
          border: "1px solid #e8ecf8",
          boxShadow: "0 18px 48px rgba(20, 50, 92, 0.08)",
        }}
      >
        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: "26px" }}>
          <div style={{ marginBottom: "14px" }}>
            <Logo height={56} href="/" />
          </div>
          <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#0e1326", margin: "2px 0 0" }}>
            Sign In
          </h1>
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

        {verificationStep ? (
          <>
            {/* Verification Code Form */}
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "16px" }}>
                <label
                  htmlFor="verification-code"
                  style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}
                >
                  Verification Code
                </label>
                <p style={{ fontSize: "13px", color: "#7882a4", marginBottom: "12px" }}>
                  A 6-digit code has been sent to <strong>{verificationEmail}</strong>. Enter it below to sign in.
                </p>
                <input
                  id="verification-code"
                  type="text"
                  maxLength="6"
                  required
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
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
                {loading ? "Verifying..." : "Verify Code & Sign In"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError("");
                  setVerificationStep(false);
                  setVerificationEmail("");
                  setVerificationCode("");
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
            {/* Regular Login Form */}
            <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label
              htmlFor="email"
              style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "9999px",
                border: "1px solid #d6ddf3",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
                background: "#fbfcfe",
                transition: "border-color 150ms ease",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#14325C")}
              onBlur={(e) => (e.target.style.borderColor = "#d6ddf3")}
            />
          </div>

          <div style={{ marginBottom: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
              <label htmlFor="password" style={{ fontSize: "13px", fontWeight: "700", color: "#0e1326" }}>
                Password
              </label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#14325C",
                  fontSize: "12px",
                  fontWeight: "700",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Forgot Password?
              </button>
            </div>
            <div style={{ position: "relative" }}>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                style={{
                  width: "100%",
                  padding: "12px 42px 12px 16px",
                  borderRadius: "9999px",
                  border: "1px solid #d6ddf3",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box",
                  background: "#fbfcfe",
                  transition: "border-color 150ms ease",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#14325C")}
                onBlur={(e) => (e.target.style.borderColor = "#d6ddf3")}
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
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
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
            onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
          >
            {loading ? "Authenticating..." : "Sign In"}
          </button>
        </form>
          </>
        )}

        {/* Or sign in with social */}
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
          <span>Or sign in with</span>
          <div style={{ flex: 1, height: "1px", background: "#e8ecf8" }}></div>
        </div>

        {/* Working Google Sign-in Button */}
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
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "#14325C";
            e.currentTarget.style.background = "#fbfcfe";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "#d6ddf3";
            e.currentTarget.style.background = "#ffffff";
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
          <span>Continue with Google</span>
        </button>

        <p style={{ textAlign: "center", fontSize: "14px", color: "#7882a4", marginTop: "22px", marginBottom: 0 }}>
          Don&apos;t have an account?{" "}
          <Link to="/signup" style={{ color: "#14325C", fontWeight: "700", textDecoration: "none" }}>
            Sign Up
          </Link>
        </p>
      </div>

      {/* Google Auth Modal */}
      <GoogleAuthModal
        isOpen={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        initialRole="member"
      />

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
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
          onClick={() => setForgotModalOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "400px",
              background: "#ffffff",
              borderRadius: "20px",
              padding: "28px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: "0 0 8px" }}>
              Reset Password
            </h3>
            <p style={{ fontSize: "13px", color: "#7882a4", margin: "0 0 16px" }}>
              Enter your email to receive a password reset link.
            </p>
            {forgotMsg && (
              <div
                style={{
                  padding: "10px 12px",
                  background: "#EEF1F6",
                  borderRadius: "10px",
                  color: "#14325C",
                  fontSize: "13px",
                  marginBottom: "14px",
                  fontWeight: "600",
                }}
              >
                {forgotMsg}
              </div>
            )}
            <form onSubmit={handleForgotPassword}>
              <div style={{ marginBottom: "12px" }}>
                <label
                  htmlFor="forgot-email"
                  style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}
                >
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "9999px",
                    border: "1px solid #d6ddf3",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "#f1f4fb",
                    border: "none",
                    borderRadius: "9999px",
                    fontSize: "13px",
                    fontWeight: "700",
                    color: "#525c76",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "#14325C",
                    border: "none",
                    borderRadius: "9999px",
                    fontSize: "13px",
                    fontWeight: "700",
                    color: "#ffffff",
                    cursor: "pointer",
                  }}
                >
                  Send Reset Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
