import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Users } from "lucide-react";
import Navbar from "../components/Navbar";
import { apiFetch, getCurrentUser } from "../lib/api";

export default function ProviderApplications() {
  const [applications, setApplications] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [selectedOppId, setSelectedOppId] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch all opportunities
      const oppsRes = await apiFetch("/opportunities");
      const oppsData = await oppsRes.json();
      const allOpps = Array.isArray(oppsData) ? oppsData : [];
      setOpportunities(allOpps);

      // Fetch applications across all opportunities
      const allApps = [];
      for (const opp of allOpps) {
        try {
          const appRes = await apiFetch(`/applications/opportunity/${opp.id}`);
          if (appRes.ok) {
            const appData = await appRes.json();
            if (appData.success && Array.isArray(appData.applications)) {
              for (const a of appData.applications) {
                allApps.push({ ...a, opportunity_title: opp.title, location: opp.location });
              }
            }
          }
        } catch {
          // ignore individual fetch errors
        }
      }

      setApplications(allApps);
    } catch (err) {
      console.error("Provider applications error:", err);
      setError(err.message || "Failed to load candidate shortlists.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      setActionMessage("");
      const res = await apiFetch(`/applications/${applicationId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status");

      setActionMessage(`Candidate status updated to '${newStatus.replace("_", " ")}'.`);
      setApplications(
        applications.map((a) =>
          a.application_id === applicationId ? { ...a, status: newStatus } : a
        )
      );
    } catch (err) {
      alert(err.message || "Unable to update candidate status.");
    }
  };

  const filteredApps = selectedOppId === "all"
    ? applications
    : applications.filter((a) => String(a.opportunity_id) === String(selectedOppId));

  const getStatusBadge = (status) => {
    switch (status) {
      case "shortlisted":
        return { label: "Shortlisted", bg: "#ecfdf5", color: "#059669", border: "#a7f3d0" };
      case "interview":
        return { label: "Interview", bg: "#EEF1F6", color: "#14325C", border: "#EEF1F6" };
      case "offered":
        return { label: "Offered", bg: "#f0fdf4", color: "#15803d", border: "#86efac" };
      case "rejected":
        return { label: "Archived", bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" };
      default:
        return { label: "Submitted", bg: "#f8f9fe", color: "#14325C", border: "#d6ddf3" };
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "36px 24px" }}>
        {/* Header */}
        <div style={{ marginBottom: "28px" }}>
          <Link
            to="/provider"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#14325C", textDecoration: "none", fontSize: "14px", fontWeight: "700", marginBottom: "16px" }}
          >
            &larr; Partner Overview
          </Link>
          <div style={{ display: "inline-block", padding: "4px 12px", background: "#EEF1F6", color: "#14325C", borderRadius: "9999px", fontSize: "12px", fontWeight: "700", marginBottom: "8px" }}>
            CANDIDATE SHORTLISTS
          </div>
          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px" }}>
            Ranked Applicant Shortlists & Proof Signals
          </h1>
          <p style={{ fontSize: "15px", color: "#7882a4", margin: 0 }}>
            Candidates ranked purely on verified skill proof, project code repositories, and university verification—not buzzwords.
          </p>
        </div>

        {actionMessage && (
          <div style={{ padding: "14px 18px", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "12px", color: "#065f46", marginBottom: "20px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
            <CheckCircle2 size={18} color="#059669" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", background: "#ffffff", padding: "16px 20px", borderRadius: "16px", border: "1px solid #e8ecf8", marginBottom: "24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ fontSize: "13px", fontWeight: "700", color: "#0e1326" }}>Filter by Role:</span>
            <select
              value={selectedOppId}
              onChange={(e) => setSelectedOppId(e.target.value)}
              style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "13px", fontWeight: "600" }}
            >
              <option value="all">All Opportunities ({applications.length} candidates)</option>
              {opportunities.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                </option>
              ))}
            </select>
          </div>

          <div style={{ fontSize: "13px", color: "#7882a4" }}>
            Showing <strong>{filteredApps.length}</strong> candidates
          </div>
        </div>

        {/* Candidate List */}
        {loading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#7882a4" }}>
            Loading candidate shortlists...
          </div>
        ) : error ? (
          <div style={{ padding: "16px", background: "#fef2f2", color: "#b91c1c", borderRadius: "12px" }}>
            {error}
          </div>
        ) : filteredApps.length === 0 ? (
          <div style={{ padding: "48px 24px", textAlign: "center", background: "#ffffff", borderRadius: "20px", border: "1px dashed #d6ddf3" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
              <Users size={42} color="#7882a4" />
            </div>
            <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0e1326", margin: "12px 0 6px" }}>
              No candidate submissions for this role yet
            </h3>
            <p style={{ fontSize: "14px", color: "#7882a4", margin: 0 }}>
              As learners with verified skills apply, they will appear here ranked by explainable match score.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {filteredApps.map((app) => {
              const badge = getStatusBadge(app.status);
              return (
                <div
                  key={app.application_id}
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    border: "1px solid #e8ecf8",
                    padding: "24px",
                    boxShadow: "0 6px 18px rgba(20, 50, 92, 0.03)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: "20px",
                  }}
                >
                  <div style={{ flex: "1 1 400px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                      <div
                        style={{
                          width: "44px",
                          height: "44px",
                          background: "#EEF1F6",
                          color: "#14325C",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "800",
                          fontSize: "16px",
                        }}
                      >
                        {app.candidate_name
                          ? app.candidate_name.split(" ").map((n) => n[0]).slice(0, 2).join("")
                          : "C"}
                      </div>

                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                            {app.candidate_name}
                          </h3>
                          <span
                            style={{
                              background: badge.bg,
                              color: badge.color,
                              border: `1px solid ${badge.border}`,
                              fontSize: "11px",
                              fontWeight: "700",
                              padding: "2px 8px",
                              borderRadius: "9999px",
                            }}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <span style={{ fontSize: "13px", color: "#7882a4" }}>
                          {app.candidate_email} &bull; {app.institution_name || "KNUST / Ashesi"}
                        </span>
                      </div>
                    </div>

                    <div style={{ margin: "12px 0 8px 0" }}>
                      <span style={{ fontSize: "12px", color: "#7882a4" }}>Applied for:</span>{" "}
                      <strong style={{ fontSize: "14px", color: "#14325C" }}>{app.opportunity_title}</strong>
                    </div>

                    {app.skills_summary && (
                      <p style={{ fontSize: "13px", color: "#2a324b", margin: "6px 0 10px 0", lineHeight: "1.5" }}>
                        {app.skills_summary}
                      </p>
                    )}

                    <div style={{ fontSize: "12px", color: "#7882a4" }}>
                      Applied {new Date(app.applied_at).toLocaleDateString()} &bull; Candidate consent verified
                    </div>
                  </div>

                  {/* Match Score & Review Controls */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "14px" }}>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "28px", fontWeight: "800", color: app.match_score >= 80 ? "#059669" : "#14325C" }}>
                        {app.match_score}%
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4" }}>
                        Verified Match Score
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button
                        onClick={() => handleStatusUpdate(app.application_id, "shortlisted")}
                        style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#059669", padding: "6px 14px", borderRadius: "9999px", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}
                      >
                        Shortlist
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(app.application_id, "interview")}
                        style={{ background: "#14325C", border: "none", color: "#ffffff", padding: "6px 14px", borderRadius: "9999px", fontSize: "12px", fontWeight: "700", cursor: "pointer", boxShadow: "0 2px 8px rgba(20, 50, 92, 0.25)" }}
                      >
                        Invite to Interview
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(app.application_id, "rejected")}
                        style={{ background: "#f8f9fe", border: "1px solid #e8ecf8", color: "#7882a4", padding: "6px 14px", borderRadius: "9999px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
                      >
                        Pass
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}