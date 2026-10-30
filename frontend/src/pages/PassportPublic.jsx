import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api";

export default function PassportPublic() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [passport, setPassport] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPassport = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await apiFetch(`/passport/public/${slug}`);
        const data = await res.json();
        if (!res.ok) {
          if (res.status === 404) {
            setError("This passport link is invalid or has been removed.");
          } else {
            setError(data.message || "Failed to load passport.");
          }
          return;
        }

        if (active) {
          setPassport(data.passport || null);
          setSkills(data.skills || []);
        }
      } catch (err) {
        if (active) setError(err.message || "Could not load passport.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPassport();
    return () => {
      active = false;
    };
  }, [slug]);

  const statusLabel = (tier, labelOverride) => {
    if (tier === "verified") {
      return { text: labelOverride || "VERIFIED", color: "#0E1326", bg: "#F0AB00" };
    }
    return { text: "Declared", color: "#5B6478", bg: "#F1F4FA", border: "1px solid #5B6478" };
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <main style={{ maxWidth: "700px", margin: "0 auto", padding: "40px 20px" }}>
        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: "#7882a4" }}>
            Loading passport...
          </div>
        ) : error ? (
          <div style={{ padding: "48px", textAlign: "center", background: "#fef2f2", borderRadius: "20px", border: "1px solid #fecaca" }}>
            <div style={{ fontSize: "20px", fontWeight: "800", color: "#b91c1c", marginBottom: "12px" }}>
              Invalid Passport Link
            </div>
            <p style={{ margin: "0 0 16px", color: "#7882a4" }}>{error}</p>
            <button
              type="button"
              onClick={() => navigate("/")}
              style={{
                background: "#14325C",
                color: "#ffffff",
                border: "none",
                padding: "10px 22px",
                borderRadius: "9999px",
                fontSize: "14px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Back to Home
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
              <div>
                <div
                  style={{
                    display: "inline-block",
                    padding: "4px 12px",
                    background: "rgba(20, 50, 92, 0.1)",
                    color: "#14325C",
                    borderRadius: "9999px",
                    fontSize: "12px",
                    fontWeight: "800",
                    marginBottom: "12px",
                  }}
                >
                  SKILL PASSPORT
                </div>
                <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 8px 0" }}>
                  {passport?.name || "Skill Passport"}
                </h1>
                <p style={{ fontSize: "14px", color: "#7882a4", margin: 0 }}>
                  Verified skills shared by {passport?.name || "this member"}.
                </p>
              </div>
            </div>

            {skills.length === 0 ? (
              <div style={{ padding: "40px", textAlign: "center", background: "#f8f9fe", borderRadius: "20px" }}>
                <p style={{ margin: "0 0 12px", color: "#7882a4" }}>
                  No skills are currently visible on this passport.
                </p>
                <p style={{ margin: 0, fontSize: "13px", color: "#7882a4" }}>
                  The member may choose which skills to display.
                </p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {skills.map((s) => {
                  const statusInfo = statusLabel(s.tier, s.verification_label_override);
                  return (
                    <div
                      key={s.id}
                      style={{
                        padding: "16px",
                        background: "#ffffff",
                        border: "1px solid #e8ecf8",
                        borderRadius: "16px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: "800", color: "#0e1326", fontSize: "16px" }}>
                          {s.skill_name}
                        </div>
                        <div style={{ fontSize: "13px", color: "#7882a4" }}>
                          {s.skill_category}
                        </div>
                      </div>
                      <span
                        style={{
                          background: statusInfo.bg,
                          color: statusInfo.color,
                          fontSize: "11px",
                          fontWeight: "800",
                          padding: "4px 10px",
                          borderRadius: "9999px",
                          border: statusInfo.border || "none",
                          textTransform: statusInfo.border ? "uppercase" : "none",
                          letterSpacing: statusInfo.border ? "0.5px" : "normal",
                        }}
                      >
                        {statusInfo.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
