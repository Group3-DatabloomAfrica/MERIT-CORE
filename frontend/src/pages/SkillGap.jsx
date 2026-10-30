import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { apiFetch } from "../lib/api";

const cardStyle = {
  background: "#ffffff",
  borderRadius: "20px",
  border: "1px solid #e8ecf8",
  padding: "28px",
  boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)",
  marginBottom: "32px",
};

const inputStyle = {
  width: "100%",
  padding: "12px 16px",
  borderRadius: "12px",
  border: "1px solid #d6ddf3",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  background: "#ffffff",
  minHeight: "48px",
};

const labelStyle = {
  display: "block",
  fontSize: "13px",
  fontWeight: "700",
  color: "#0e1326",
  marginBottom: "6px",
};

const primaryButtonStyle = (disabled) => ({
  minHeight: "48px",
  background: "#14325C",
  color: "#ffffff",
  border: "none",
  padding: "12px 24px",
  borderRadius: "9999px",
  fontSize: "14px",
  fontWeight: "700",
  cursor: disabled ? "not-allowed" : "pointer",
  opacity: disabled ? 0.6 : 1,
  boxShadow: "0 6px 18px rgba(20, 50, 92, 0.25)",
});

const statusLabel = (status) => {
  if (status === "met") return { text: "Met", color: "#059669", bg: "#ecfdf5" };
  if (status === "not_met") return { text: "Not Met", color: "#b91c1c", bg: "#fef2f2" };
  return { text: "Not Claimed", color: "#5B6478", bg: "#F1F4FA", border: "1px solid #5B6478" };
};

export default function SkillGap() {

  const [archetypes, setArchetypes] = useState([]);
  const [selectedArchetypeId, setSelectedArchetypeId] = useState("");
  const [gap, setGap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fetchingGap, setFetchingGap] = useState(false);

  useEffect(() => {
    let active = true;

    const loadArchetypes = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await apiFetch("/role-archetypes");
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load role archetypes.");

        if (active) setArchetypes(data.role_archetypes || []);
      } catch (err) {
        if (active) setError(err.message || "Could not load role archetypes.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadArchetypes();
    return () => {
      active = false;
    };
  }, []);

  const loadGap = async (id) => {
    setError("");
    setNotice("");
    setGap(null);
    setFetchingGap(true);
    try {
      const res = await apiFetch(`/role-archetypes/${id}/gap`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to compute skill gap.");
      setGap(data);
      if (data.published === false) {
        setNotice(data.message || "Requirements for this role are coming soon.");
      }
    } catch (err) {
      setError(err.message || "Could not compute skill gap.");
    } finally {
      setFetchingGap(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1280px", margin: "0 auto", padding: "32px 24px" }}>
        <section style={cardStyle}>
          <div>
            <div
              style={{
                display: "inline-block",
                padding: "4px 12px",
                background: "rgba(20, 50, 92, 0.1)",
                color: "#14325C",
                borderRadius: "9999px",
                fontSize: "12px",
                fontWeight: "700",
                marginBottom: "12px",
              }}
            >
              SKILL GAP
            </div>
            <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 8px 0" }}>
              Compare Your Skills to a Role
            </h1>
            <p style={{ fontSize: "16px", color: "#7882a4", margin: 0, maxWidth: "620px", lineHeight: "1.5" }}>
              Select a role archetype to see how your claimed and verified skills match its requirements.
            </p>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            style={{
              padding: "14px 16px",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "12px",
              color: "#b91c1c",
              fontSize: "13px",
              fontWeight: "600",
              marginBottom: "24px",
            }}
          >
            {error}
          </div>
        )}
        {notice && (
          <div
            role="status"
            style={{
              padding: "14px 16px",
              background: "#ecfdf5",
              border: "1px solid #bbf7d0",
              borderRadius: "12px",
              color: "#047857",
              fontSize: "13px",
              fontWeight: "600",
              marginBottom: "24px",
            }}
          >
            {notice}
          </div>
        )}

        {loading ? (
          <div style={{ padding: "24px", textAlign: "center", color: "#7882a4" }}>Loading roles...</div>
        ) : archetypes.length === 0 ? (
          <div style={{ padding: "24px", textAlign: "center", background: "#f8f9fe", borderRadius: "12px" }}>
            <p style={{ margin: 0, color: "#7882a4" }}>No published role archetypes available yet.</p>
          </div>
        ) : (
          <section style={cardStyle}>
            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle} htmlFor="archetype-select">
                Choose a Role Archetype
              </label>
              <select
                id="archetype-select"
                value={selectedArchetypeId}
                onChange={(e) => setSelectedArchetypeId(e.target.value)}
                disabled={fetchingGap}
                style={inputStyle}
              >
                <option value="">-- Select a role --</option>
                {archetypes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} - {a.track}
                  </option>
                ))}
              </select>
            </div>

            {selectedArchetypeId && (
              <button
                type="button"
                onClick={() => loadGap(selectedArchetypeId)}
                disabled={fetchingGap}
                style={{
                  ...primaryButtonStyle(fetchingGap),
                  marginTop: "12px",
                }}
              >
                {fetchingGap ? "Computing..." : "View Skill Gap"}
              </button>
            )}
          </section>
        )}

        {gap && gap.published === false && (
          <section style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                  {gap.archetype.name}
                </h2>
                <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                  {gap.archetype.track}
                </p>
              </div>
            </div>
            <div style={{ padding: "24px", textAlign: "center", background: "#f8f9fe", borderRadius: "12px" }}>
              <p style={{ margin: "0 0 8px", fontSize: "15px", fontWeight: "700", color: "#0e1326" }}>
                Coming Soon
              </p>
              <p style={{ margin: 0, color: "#7882a4" }}>{gap.message}</p>
            </div>
          </section>
        )}

        {gap && gap.published === true && gap.gap.length === 0 && (
          <section style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                  {gap.archetype.name}
                </h2>
                <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                  {gap.archetype.track}
                </p>
              </div>
            </div>
            <div style={{ padding: "24px", textAlign: "center", background: "#f8f9fe", borderRadius: "12px" }}>
              <p style={{ margin: 0, color: "#7882a4" }}>No requirements defined for this role yet.</p>
            </div>
          </section>
        )}

        {gap && gap.published === true && gap.gap.length > 0 && (
          <section style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                  {gap.archetype.name}
                </h2>
                <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                  {gap.archetype.track}
                </p>
              </div>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "2px solid #e8ecf8" }}>
                  <th style={{ padding: "12px", color: "#7882a4", fontWeight: "700", fontSize: "12px" }}>
                    Skill
                  </th>
                  <th style={{ padding: "12px", color: "#7882a4", fontWeight: "700", fontSize: "12px", width: "120px" }}>
                    Required Level
                  </th>
                  <th style={{ padding: "12px", color: "#7882a4", fontWeight: "700", fontSize: "12px", width: "120px" }}>
                    Your Tier
                  </th>
                  <th style={{ padding: "12px", color: "#7882a4", fontWeight: "700", fontSize: "12px", width: "120px" }}>
                    Your Level
                  </th>
                  <th style={{ padding: "12px", color: "#7882a4", fontWeight: "700", fontSize: "12px", width: "140px" }}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {gap.gap.map((g) => {
                  const statusInfo = statusLabel(g.status);
                  return (
                    <tr key={g.skill_id} style={{ borderBottom: "1px solid #e8ecf8" }}>
                      <td style={{ padding: "12px" }}>
                        <div style={{ fontWeight: "700", color: "#0e1326" }}>{g.skill_name}</div>
                        <div style={{ fontSize: "12px", color: "#7882a4" }}>{g.skill_category}</div>
                      </td>
                      <td style={{ padding: "12px" }}>{g.required_level}</td>
                      <td style={{ padding: "12px" }}>
                        {g.tier ? g.tier.charAt(0).toUpperCase() + g.tier.slice(1) : "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {g.self_level !== null ? `Level ${g.self_level}` : "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                      <span
                        style={{
                          background: statusInfo.bg,
                          color: statusInfo.color,
                          fontSize: "11px",
                          fontWeight: "700",
                          padding: "2px 8px",
                          borderRadius: "9999px",
                          border: statusInfo.border || "none",
                          textTransform: statusInfo.border ? "uppercase" : "none",
                          letterSpacing: statusInfo.border ? "0.5px" : "normal",
                        }}
                      >
                        {statusInfo.text}
                      </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}
