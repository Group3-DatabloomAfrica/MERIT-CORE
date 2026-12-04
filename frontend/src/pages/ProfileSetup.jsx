import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch, getCurrentUser } from "../lib/api";
import Logo from "../components/Logo";

const STUDENT_OR_GRADUATE_OPTIONS = [
  { value: "student", label: "Student" },
  { value: "graduate", label: "Graduate" },
];

const inputStyle = {
  width: "100%",
  padding: "12px 16px",
  borderRadius: "12px",
  border: "1px solid var(--mc-color-border-subtle)",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  background: "var(--mc-color-surface)",
  minHeight: "48px",
};

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: 700,
  color: "var(--mc-color-text)",
  marginBottom: "6px",
};

export default function ProfileSetup() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [location, setLocation] = useState("");
  const [studentOrGraduate, setStudentOrGraduate] = useState("");
  const [qualification, setQualification] = useState("");
  const [programField, setProgramField] = useState("");
  const [skillset, setSkillset] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!studentOrGraduate) {
      setError("Please select whether you are a student or a graduate.");
      return;
    }
    if (!skillset) {
      setError("Please enter your primary skillset.");
      return;
    }

    try {
      setLoading(true);
      const res = await apiFetch("/member-survey", {
        method: "POST",
        body: JSON.stringify({
          full_name: user?.full_name || "",
          email: user?.email || "",
          location: location.trim() || undefined,
          student_or_graduate: studentOrGraduate,
          skillset,
          qualification: qualification.trim(),
          program_field: programField.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not save your profile. Please try again.");
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Profile setup error:", err);
      setError(err.message || "Could not save your profile. Please try again.");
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
        padding: "32px 16px",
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
        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          <div style={{ marginBottom: "14px" }}>
            <Logo height={52} href="/" />
          </div>
          <h1 style={{ fontSize: "23px", fontWeight: 800, color: "var(--mc-color-text)", margin: "2px 0 6px" }}>
            Set up your profile
          </h1>
          <p style={{ fontSize: "14px", color: "var(--mc-color-text-muted)", margin: 0 }}>
            A few details so Hiring Partners understand your background.
          </p>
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

        <form onSubmit={handleSubmit}>
          {/* Location */}
          <div style={{ marginBottom: "14px" }}>
            <label style={labelStyle} htmlFor="location">
              Location
            </label>
            <input
              id="location"
              type="text"
              placeholder="e.g. Accra, Ghana"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Student / Graduate */}
          <div style={{ marginBottom: "14px" }}>
            <label style={labelStyle}>Student or graduate?</label>
            <div role="group" aria-label="Student or graduate?" style={{ display: "flex", gap: "10px" }}>
              {STUDENT_OR_GRADUATE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={studentOrGraduate === option.value}
                  onClick={() => setStudentOrGraduate(option.value)}
                  style={{
                    flex: 1,
                    minHeight: "48px",
                    padding: "12px 16px",
                    borderRadius: "12px",
                    border: `1.5px solid ${
                      studentOrGraduate === option.value
                        ? "var(--mc-color-brand)"
                        : "var(--mc-color-border-subtle)"
                    }`,
                    background:
                      studentOrGraduate === option.value
                        ? "var(--mc-color-brand-light)"
                        : "var(--mc-color-surface)",
                    color: "var(--mc-color-text)",
                    fontSize: "14px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Qualification */}
          <div style={{ marginBottom: "14px" }}>
            <label style={labelStyle} htmlFor="qualification">
              Education level
            </label>
            <input
              id="qualification"
              type="text"
              required
              placeholder="e.g. Bachelor's Degree, Diploma, SHS"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Program field */}
          <div style={{ marginBottom: "14px" }}>
            <label style={labelStyle} htmlFor="program_field">
              Field of interest
            </label>
            <input
              id="program_field"
              type="text"
              required
              placeholder="e.g. Computer Science, Accounting"
              value={programField}
              onChange={(e) => setProgramField(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Skillset */}
          <div style={{ marginBottom: "20px" }}>
            <label style={labelStyle} htmlFor="skillset">
              Primary skillset
            </label>
            <input
              id="skillset"
              type="text"
              required
              placeholder="e.g. Software Development, Design"
              value={skillset}
              onChange={(e) => setSkillset(e.target.value)}
              style={inputStyle}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              background: "var(--mc-color-brand)",
              color: "#ffffff",
              border: "none",
              padding: "14px",
              borderRadius: "var(--mc-radius-pill)",
              fontSize: "15px",
              fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1,
              boxShadow: "0 6px 18px rgba(20, 50, 92, 0.35)",
            }}
          >
            {loading ? "Saving..." : "Save & Continue"}
          </button>
        </form>
      </div>
    </div>
  );
}
