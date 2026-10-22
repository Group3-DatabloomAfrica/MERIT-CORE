import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import Navbar from "../components/Navbar";
import { apiFetch } from "../lib/api";

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await apiFetch("/applications/my");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load applications");
      setApplications(data.applications || []);
    } catch (err) {
      console.error("Applications load error:", err);
      setError(err.message || "Unable to load your applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case "shortlisted":
        return { label: "Shortlisted", bg: "#ecfdf5", color: "#059669", border: "#a7f3d0" };
      case "interview":
        return { label: "Interview Scheduled", bg: "#EEF1F6", color: "#14325C", border: "#EEF1F6" };
      case "under_review":
        return { label: "Under Review", bg: "#fff8e6", color: "#b45309", border: "#fde68a" };
      case "offered":
        return { label: "Offer Received", bg: "#f0fdf4", color: "#15803d", border: "#86efac" };
      case "rejected":
        return { label: "Archived", bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" };
      default:
        return { label: "Submitted", bg: "#f8f9fe", color: "#14325C", border: "#d6ddf3" };
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "36px 24px" }}>
        {/* Header */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{ display: "inline-block", padding: "4px 12px", background: "#EEF1F6", color: "#14325C", borderRadius: "9999px", fontSize: "12px", fontWeight: "700", marginBottom: "8px" }}>
            CONSENT-BASED HIRING PIPELINE
          </div>
          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#0e1326", margin: "0 0 8px" }}>
            My Active Applications & Matched Shortlists
          </h1>
          <p style={{ fontSize: "15px", color: "#7882a4", margin: 0 }}>
            Every application shares only verified project proof directly with the hiring partner—never your private contact details without your explicit consent.
          </p>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px" }}>
          <div style={{ background: "#ffffff", padding: "20px", borderRadius: "16px", border: "1px solid #e8ecf8" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#7882a4" }}>Total Submitted</span>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#0e1326", marginTop: "4px" }}>
              {applications.length}
            </div>
          </div>

          <div style={{ background: "#ffffff", padding: "20px", borderRadius: "16px", border: "1px solid #e8ecf8" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#7882a4" }}>Shortlisted by Partners</span>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#059669", marginTop: "4px" }}>
              {applications.filter((a) => a.status === "shortlisted" || a.status === "interview").length}
            </div>
          </div>

          <div style={{ background: "#ffffff", padding: "20px", borderRadius: "16px", border: "1px solid #e8ecf8" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#7882a4" }}>Avg. Skill Match Score</span>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#14325C", marginTop: "4px" }}>
              {applications.length > 0
                ? `${Math.round(applications.reduce((acc, curr) => acc + (curr.match_score || 0), 0) / applications.length)}%`
                : "—"}
            </div>
          </div>
        </div>

        {/* Applications List */}
        <section style={{ background: "#ffffff", borderRadius: "20px", border: "1px solid #e8ecf8", padding: "28px", boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)" }}>
          <h2 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: "0 0 20px" }}>
            Application History
          </h2>

          {loading ? (
            <div style={{ padding: "40px", textAlign: "center", color: "#7882a4" }}>
              Loading applications...
            </div>
          ) : error ? (
            <div style={{ padding: "16px", background: "#fef2f2", color: "#b91c1c", borderRadius: "12px" }}>
              {error}
            </div>
          ) : applications.length === 0 ? (
            <div style={{ padding: "48px 20px", textAlign: "center", background: "#f8f9fe", borderRadius: "14px", border: "1px dashed #d6ddf3" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
                <FileText size={42} color="#7882a4" />
              </div>
              <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0e1326", margin: "12px 0 6px" }}>
                No applications submitted yet
              </h3>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "0 0 16px" }}>
                Explore open career opportunities at Hubtel, Zeepay, mPharma and Paystack and apply with 1 click based on your verified skills.
              </p>
              <Link
                to="/opportunities"
                style={{
                  background: "#14325C",
                  color: "#ffffff",
                  textDecoration: "none",
                  padding: "10px 22px",
                  borderRadius: "9999px",
                  fontSize: "14px",
                  fontWeight: "700",
                  display: "inline-block",
                  boxShadow: "0 4px 14px rgba(20, 50, 92, 0.25)"
                }}
              >
                Browse Career Roles &rarr;
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {applications.map((app) => {
                const badge = getStatusBadge(app.status);
                return (
                  <div
                    key={app.id}
                    style={{
                      border: "1px solid #e8ecf8",
                      borderRadius: "16px",
                      padding: "20px",
                      background: "#ffffff",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "16px"
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                        <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                          {app.opportunity_title}
                        </h3>
                        <span
                          style={{
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                            fontSize: "11px",
                            fontWeight: "700",
                            padding: "2px 8px",
                            borderRadius: "9999px"
                          }}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <div style={{ fontSize: "14px", color: "#14325C", fontWeight: "700", marginBottom: "4px" }}>
                        {app.organization_name} &bull; <span style={{ color: "#7882a4", fontWeight: "400" }}>{app.location}</span>
                      </div>

                      <div style={{ fontSize: "12px", color: "#7882a4" }}>
                        Applied on {new Date(app.applied_at).toLocaleDateString()} &bull; Consent granted to {app.organization_name}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4" }}>Verified Match</span>
                        <div style={{ fontSize: "20px", fontWeight: "800", color: app.match_score >= 80 ? "#059669" : "#14325C" }}>
                          {app.match_score}%
                        </div>
                      </div>

                      <Link
                        to={`/opportunities/${app.opportunity_id}`}
                        style={{
                          background: "#f8f9fe",
                          border: "1px solid #e8ecf8",
                          color: "#14325C",
                          textDecoration: "none",
                          padding: "8px 16px",
                          borderRadius: "9999px",
                          fontSize: "13px",
                          fontWeight: "700"
                        }}
                      >
                        View Role &rarr;
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}