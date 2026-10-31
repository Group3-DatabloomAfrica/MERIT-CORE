import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { apiFetch, saveSession } from "../lib/api";
import { X, Shield } from "lucide-react";

export default function GoogleAuthModal({ isOpen, onClose, initialRole = "member" }) {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [organizationName, setOrganizationName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSelectedRole(initialRole || "member");
      setError("");
    }
  }, [isOpen, initialRole]);

  if (!isOpen) return null;

  const handleGoogleSuccess = async (credentialResponse) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    try {
      setLoading(true);
      setError("");

      if (!credentialResponse?.credential) {
        throw new Error("No credential token received from Google.");
      }

      const payload = {
        token: credentialResponse.credential,
        credential: credentialResponse.credential,
        role: selectedRole || "member",
        organization_name: organizationName.trim() || null,
      };

      const res = await apiFetch("/auth/google", {
        method: "POST",
        body: JSON.stringify(payload),
        signal: controller.signal,
        // Show verification failures inside the modal instead of bouncing to /login.
        skipAuthRedirect: true,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Google authentication failed.");
      }

      saveSession({ token: data.token, user: data.user });

      // Route by role
      const targetRole = data.user.role;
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

      onClose();
    } catch (err) {
      console.error("Google auth error:", err);
      if (err.name === "AbortError") {
        setError("The server took too long to respond. Please try again.");
      } else {
        setError(err.message || "Failed to sign in with Google.");
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Google Sign-In was unsuccessful or was cancelled. Please try again.");
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(14, 19, 38, 0.65)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          background: "#ffffff",
          borderRadius: "24px",
          overflow: "hidden",
          boxShadow: "0 24px 64px rgba(20, 50, 92, 0.18)",
          border: "1px solid #e8ecf8",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Google Logo */}
        <div
          style={{
            padding: "24px 28px 18px",
            borderBottom: "1px solid #f1f4fb",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <svg width="28" height="28" viewBox="0 0 24 24">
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
            <div>
              <h2 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                Sign in with Google
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "#f1f4fb",
              border: "none",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#525c76",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: "20px 28px 24px" }}>
          {error && (
            <div
              style={{
                padding: "10px 14px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "10px",
                color: "#b91c1c",
                fontSize: "13px",
                marginBottom: "16px",
              }}
            >
              {error}
            </div>
          )}

          {/* Role selector pill tabs */}
          <div style={{ marginBottom: "18px" }}>
            <label
              style={{
                fontSize: "12px",
                fontWeight: "700",
                color: "#525c76",
                display: "block",
                marginBottom: "8px",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Sign in as:
            </label>
            <div
              style={{
                display: "flex",
                background: "#f8f9fe",
                padding: "4px",
                borderRadius: "9999px",
                border: "1px solid #e8ecf8",
                gap: "4px",
              }}
            >
              {[
                { id: "member", label: "Member" },
                { id: "hiring_partner", label: "Hiring Partner" },
              ].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRole(r.id)}
                  style={{
                    flex: 1,
                    padding: "7px 10px",
                    borderRadius: "9999px",
                    border: "none",
                    fontSize: "12px",
                    fontWeight: "700",
                    background: selectedRole === r.id ? "#14325C" : "transparent",
                    color: selectedRole === r.id ? "#ffffff" : "#7882a4",
                    cursor: "pointer",
                    transition: "all 120ms ease",
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Organization Name Input (for Hiring Partner role) */}
          {selectedRole === "hiring_partner" && (
            <div style={{ marginBottom: "18px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "12px",
                  fontWeight: "700",
                  color: "#0e1326",
                  marginBottom: "6px",
                }}
              >
                Company / Organization Name
              </label>
              <input
                type="text"
                placeholder="e.g. Hubtel Ghana or Zeepay"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  border: "1px solid #d6ddf3",
                  fontSize: "13px",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />
            </div>
          )}

          {/* Real Google Login Button from @react-oauth/google */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              marginTop: "8px",
              minHeight: "50px",
            }}
          >
            {loading ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  padding: "12px",
                  color: "#14325C",
                  fontWeight: "600",
                  fontSize: "14px",
                }}
              >
                <span>Authenticating with MERIT-CORE...</span>
              </div>
            ) : (
              <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="outline"
                  size="large"
                  shape="pill"
                  text="continue_with"
                  width="380"
                />
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginTop: "20px",
              paddingTop: "14px",
              borderTop: "1px solid #f1f4fb",
              fontSize: "11px",
              color: "#7882a4",
            }}
          >
            <Shield size={14} color="#14325C" />
            <span>
              MERIT-CORE uses Google Identity for secure, verified, proof-based access.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
