import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import Navbar from "../components/Navbar";
import { getCurrentUser, apiFetch } from "../lib/api";

export default function StudentDashboard() {
  const user = getCurrentUser();
  const firstName = user?.full_name ? user.full_name.split(" ")[0] : "Member";

  const [skills, setSkills] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        if (!user?.id) return;

        const [skillsRes, oppsRes, appsRes, savedRes] = await Promise.all([
          apiFetch(`/skills/member/${user.id}`),
          apiFetch("/opportunities"),
          apiFetch("/applications/my"),
          apiFetch("/saved-opportunities")
        ]);

        if (skillsRes.ok) {
          const sData = await skillsRes.json();
          if (sData.success) setSkills(sData.skills || []);
        }

        if (oppsRes.ok) {
          const oData = await oppsRes.json();
          setOpportunities(Array.isArray(oData) ? oData.slice(0, 4) : []);
        }

        if (appsRes.ok) {
          const aData = await appsRes.json();
          if (aData.success) setApplications(aData.applications || []);
        }

        if (savedRes.ok) {
          const svData = await savedRes.json();
          if (svData.success && Array.isArray(svData.opportunities)) {
            setSavedCount(svData.opportunities.length);
          }
        }
      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.id]);

  const verifiedSkillsCount = skills.filter((s) => s.verification_status === "verified").length;

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1280px", margin: "0 auto", padding: "32px 24px" }}>
        {/* Welcome Banner */}
        <section
          style={{
            background: "linear-gradient(135deg, #14325C 0%, #0B2240 100%)",
            borderRadius: "22px",
            padding: "36px 32px",
            color: "#ffffff",
            marginBottom: "32px",
            boxShadow: "0 12px 32px rgba(20, 50, 92, 0.2)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "24px",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-block",
                padding: "4px 12px",
                background: "rgba(255, 255, 255, 0.15)",
                color: "#ffffff",
                borderRadius: "9999px",
                fontSize: "12px",
                fontWeight: "700",
                marginBottom: "12px",
                backdropFilter: "blur(4px)",
              }}
            >
              PROOF-BASED CAREER HUB
            </div>
            <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 8px 0" }}>
              Welcome back, {firstName}
            </h1>
            <p style={{ fontSize: "16px", color: "#EEF1F6", margin: 0, maxWidth: "600px", lineHeight: "1.5" }}>
              Your verified skills are matched directly against live career roles at top Ghanaian employers like Hubtel, Zeepay, and mPharma.
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link
              to="/profile"
              style={{
                background: "#ffffff",
                color: "#14325C",
                textDecoration: "none",
                padding: "12px 24px",
                borderRadius: "9999px",
                fontSize: "14px",
                fontWeight: "700",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
              }}
            >
              + Submit Project Evidence
            </Link>
            <Link
              to="/opportunities"
              style={{
                background: "rgba(255, 255, 255, 0.15)",
                color: "#ffffff",
                textDecoration: "none",
                padding: "12px 24px",
                borderRadius: "9999px",
                fontSize: "14px",
                fontWeight: "700",
                border: "1px solid rgba(255, 255, 255, 0.3)",
              }}
            >
              Explore Roles &rarr;
            </Link>
          </div>
        </section>

        {/* Real Metrics Row */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", marginBottom: "36px" }}>
          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Certified Skills</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#14325C", marginTop: "6px" }}>
              {verifiedSkillsCount}
            </div>
            <span style={{ fontSize: "12px", color: "#059669", fontWeight: "600" }}>University sign-off verified</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Active Applications</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#0e1326", marginTop: "6px" }}>
              {applications.length}
            </div>
            <span style={{ fontSize: "12px", color: "#7882a4" }}>Consent-based submissions</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Saved Roles</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#0e1326", marginTop: "6px" }}>
              {savedCount}
            </div>
            <span style={{ fontSize: "12px", color: "#7882a4" }}>Bookmarked for review</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Open Industry Roles</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#ffb800", marginTop: "6px" }}>
              {opportunities.length}
            </div>
            <span style={{ fontSize: "12px", color: "#7882a4" }}>Accra & Remote Hybrid</span>
          </div>
        </section>

        {/* Verified Skills Showcase */}
        <section
          style={{
            background: "#ffffff",
            borderRadius: "20px",
            border: "1px solid #e8ecf8",
            padding: "28px",
            boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)",
            marginBottom: "36px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                My Verified Skills & University Proof
              </h2>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                Employers view these certified signals instead of unverified CV claims.
              </p>
            </div>
            <Link
              to="/profile"
              style={{ color: "#14325C", fontSize: "14px", fontWeight: "700", textDecoration: "none" }}
            >
              Manage Portfolio &rarr;
            </Link>
          </div>

          {skills.length === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", background: "#f8f9fe", borderRadius: "12px" }}>
              <p style={{ margin: "0 0 12px", color: "#7882a4" }}>No skills recorded yet.</p>
              <Link to="/profile" style={{ color: "#14325C", fontWeight: "700" }}>+ Add your first skill</Link>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
              {skills.map((sk) => (
                <div
                  key={sk.id}
                  style={{
                    padding: "16px",
                    borderRadius: "14px",
                    border: "1px solid #e8ecf8",
                    background: sk.verification_status === "verified" ? "#ffffff" : "#f8f9fe",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <strong style={{ fontSize: "15px", color: "#0e1326" }}>{sk.skill_name}</strong>
                      <span
                        style={{
                          background: sk.verification_status === "verified" ? "#ecfdf5" : "#fff8e6",
                          color: sk.verification_status === "verified" ? "#059669" : "#b45309",
                          fontSize: "11px",
                          fontWeight: "700",
                          padding: "2px 8px",
                          borderRadius: "9999px",
                        }}
                      >
                        {sk.verification_status === "verified" ? "Verified" : "Pending Sign-off"}
                      </span>
                    </div>
                    <span style={{ fontSize: "12px", color: "#7882a4", marginTop: "4px", display: "block" }}>
                      Level {sk.verified_level || sk.self_level} of 4 &bull; {sk.evidence_title || "Project Proof"}
                    </span>
                  </div>

                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: sk.verification_status === "verified" ? "#EEF1F6" : "#f1f4fa",
                      color: "#14325C",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "800",
                      fontSize: "13px",
                    }}
                  >
                    L{sk.verified_level || sk.self_level}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recommended Career Opportunities Section */}
        <section
          style={{
            background: "#ffffff",
            borderRadius: "20px",
            border: "1px solid #e8ecf8",
            padding: "28px",
            boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                Matched Career Roles at Ghana's Top Tech Firms
              </h2>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                Jobs with structured skill requirements that match your certified profile.
              </p>
            </div>
            <Link
              to="/opportunities"
              style={{ color: "#14325C", fontSize: "14px", fontWeight: "700", textDecoration: "none" }}
            >
              View All ({opportunities.length}) &rarr;
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px" }}>
            {opportunities.map((opp) => (
              <div
                key={opp.id}
                style={{
                  border: "1px solid #e8ecf8",
                  borderRadius: "16px",
                  padding: "20px",
                  background: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "transform 150ms ease, box-shadow 150ms ease",
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                    <span style={{ fontSize: "11px", fontWeight: "700", background: "#EEF1F6", color: "#14325C", padding: "3px 8px", borderRadius: "9999px" }}>
                      {opp.opportunity_type}
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "#7882a4" }}>
                      <MapPin size={13} color="#7882a4" /> {opp.location}
                    </span>
                  </div>

                  <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px 0" }}>
                    {opp.title}
                  </h3>

                  <div style={{ fontSize: "14px", fontWeight: "700", color: "#14325C", marginBottom: "12px" }}>
                    {opp.organization}
                  </div>

                  {Array.isArray(opp.required_skills) && opp.required_skills.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "16px" }}>
                      {opp.required_skills.map((sk) => (
                        <span
                          key={sk.skill_id}
                          style={{
                            background: "#f8f9fe",
                            color: "#2a324b",
                            border: "1px solid #e8ecf8",
                            fontSize: "11px",
                            fontWeight: "600",
                            padding: "2px 8px",
                            borderRadius: "9999px",
                          }}
                        >
                          {sk.skill_name} (L{sk.required_level})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid #f1f4fa", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Link
                    to={`/opportunities/${opp.id}`}
                    style={{
                      background: "#14325C",
                      color: "#ffffff",
                      textDecoration: "none",
                      padding: "8px 18px",
                      borderRadius: "9999px",
                      fontSize: "13px",
                      fontWeight: "700",
                      width: "100%",
                      textAlign: "center",
                      boxShadow: "0 4px 10px rgba(20, 50, 92, 0.2)",
                    }}
                  >
                    View Match & Apply
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}