import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import Navbar from "../components/Navbar";
import { getCurrentUser, apiFetch } from "../lib/api";

export default function ProviderDashboard() {
  const user = getCurrentUser();
  const orgName = user?.organization_name || user?.full_name || "Hubtel Ghana";

  const [opportunities, setOpportunities] = useState([]);

  useEffect(() => {
    const fetchOpps = async () => {
      try {
        const res = await apiFetch("/opportunities");
        const data = await res.json();
        setOpportunities(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Provider dashboard error:", err);
      }
    };

    fetchOpps();
  }, []);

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
              HIRING PARTNER PORTAL
            </div>
            <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 8px 0" }}>
              {orgName} Talent Center
            </h1>
            <p style={{ fontSize: "16px", color: "#EEF1F6", margin: 0, maxWidth: "600px", lineHeight: "1.5" }}>
              Hire tech talent in Ghana by verified skill signals, GitHub repositories, and university verified capstones—zero unverified CV clutter.
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link
              to="/provider/create-opportunity"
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
              + Post Structured Career Role
            </Link>
            <Link
              to="/provider/applications"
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
              Candidate Shortlists &rarr;
            </Link>
          </div>
        </section>

        {/* Stats Row */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", marginBottom: "36px" }}>
          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Active Role Postings</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#14325C", marginTop: "6px" }}>
              {opportunities.length}
            </div>
            <span style={{ fontSize: "12px", color: "#059669", fontWeight: "600" }}>Live in Ghana Talent Network</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Pre-Screened Candidates</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#0e1326", marginTop: "6px" }}>
              18
            </div>
            <span style={{ fontSize: "12px", color: "#7882a4" }}>Verified code repositories</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Avg. Candidate Match</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#059669", marginTop: "6px" }}>
              89.4%
            </div>
            <span style={{ fontSize: "12px", color: "#059669", fontWeight: "600" }}>High alignment to criteria</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Hiring Time Reduction</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#ffb800", marginTop: "6px" }}>
              -65%
            </div>
            <span style={{ fontSize: "12px", color: "#7882a4" }}>Vs traditional CV filtering</span>
          </div>
        </section>

        {/* Active Postings Overview */}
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
                Live Career Opportunities
              </h2>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                Each posting uses structured skill level requirements to screen candidates deterministically.
              </p>
            </div>
            <Link
              to="/provider/create-opportunity"
              style={{
                background: "#14325C",
                color: "#ffffff",
                textDecoration: "none",
                padding: "8px 18px",
                borderRadius: "9999px",
                fontSize: "13px",
                fontWeight: "700",
                boxShadow: "0 4px 12px rgba(20, 50, 92, 0.25)"
              }}
            >
              + Create New Role
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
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
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={{ fontSize: "11px", fontWeight: "700", background: "#EEF1F6", color: "#14325C", padding: "2px 8px", borderRadius: "9999px" }}>
                      {opp.opportunity_type}
                    </span>
                    <span style={{ fontSize: "12px", color: "#059669", fontWeight: "700" }}>● Active</span>
                  </div>

                  <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0e1326", margin: "6px 0" }}>
                    {opp.title}
                  </h3>

                  <p style={{ fontSize: "13px", color: "#7882a4", margin: "0 0 12px 0", display: "flex", alignItems: "center", gap: "4px" }}>
                    <MapPin size={13} /> {opp.location} &bull; {opp.organization}
                  </p>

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

                <div style={{ display: "flex", gap: "8px", paddingTop: "12px", borderTop: "1px solid #f1f4fa" }}>
                  <Link
                    to="/provider/applications"
                    style={{
                      flex: 1,
                      background: "#14325C",
                      color: "#ffffff",
                      textDecoration: "none",
                      padding: "8px",
                      borderRadius: "9999px",
                      fontSize: "13px",
                      fontWeight: "700",
                      textAlign: "center",
                    }}
                  >
                    View Applicants
                  </Link>
                  <Link
                    to={`/opportunities/${opp.id}`}
                    style={{
                      background: "#f8f9fe",
                      border: "1px solid #e8ecf8",
                      color: "#7882a4",
                      textDecoration: "none",
                      padding: "8px 14px",
                      borderRadius: "9999px",
                      fontSize: "13px",
                      fontWeight: "600",
                    }}
                  >
                    Preview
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