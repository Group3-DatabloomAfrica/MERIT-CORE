import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Briefcase, MapPin } from "lucide-react";
import Navbar from "../components/Navbar";
import { apiFetch, getCurrentUser } from "../lib/api";

export default function ProviderOpportunities() {
  const user = getCurrentUser();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOpportunities = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await apiFetch("/opportunities");
      const data = await res.json();
      setOpportunities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Provider opportunities load error:", err);
      setError("Failed to load opportunities.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1200px", margin: "0 auto", padding: "36px 24px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "20px", marginBottom: "32px" }}>
          <div>
            <Link
              to="/provider"
              style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#14325C", textDecoration: "none", fontSize: "14px", fontWeight: "700", marginBottom: "12px" }}
            >
              &larr; Partner Overview
            </Link>
            <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px" }}>
              My Published Career Opportunities
            </h1>
            <p style={{ fontSize: "15px", color: "#7882a4", margin: 0 }}>
              Manage structured postings and review pre-screened talent shortlists.
            </p>
          </div>

          <Link
            to="/provider/create-opportunity"
            style={{
              background: "#14325C",
              color: "#ffffff",
              textDecoration: "none",
              padding: "12px 24px",
              borderRadius: "9999px",
              fontSize: "14px",
              fontWeight: "700",
              boxShadow: "0 4px 14px rgba(20, 50, 92, 0.25)"
            }}
          >
            + Post New Career Role
          </Link>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "32px" }}>
          <div style={{ background: "#ffffff", padding: "20px", borderRadius: "16px", border: "1px solid #e8ecf8" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#7882a4" }}>Active Postings</span>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#14325C", marginTop: "4px" }}>
              {opportunities.length}
            </div>
          </div>

          <div style={{ background: "#ffffff", padding: "20px", borderRadius: "16px", border: "1px solid #e8ecf8" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#7882a4" }}>Total Verified Shortlists</span>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#059669", marginTop: "4px" }}>
              18
            </div>
          </div>

          <div style={{ background: "#ffffff", padding: "20px", borderRadius: "16px", border: "1px solid #e8ecf8" }}>
            <span style={{ fontSize: "12px", fontWeight: "600", color: "#7882a4" }}>Platform Reach</span>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#0e1326", marginTop: "4px" }}>
              KNUST &bull; UG &bull; Ashesi
            </div>
          </div>
        </div>

        {/* Opportunities List */}
        {loading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#7882a4" }}>
            Loading published opportunities...
          </div>
        ) : error ? (
          <div style={{ padding: "16px", background: "#fef2f2", color: "#b91c1c", borderRadius: "12px" }}>
            {error}
          </div>
        ) : opportunities.length === 0 ? (
          <div style={{ padding: "48px 24px", textAlign: "center", background: "#ffffff", borderRadius: "20px", border: "1px dashed #d6ddf3" }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
              <Briefcase size={42} color="#7882a4" />
            </div>
            <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0e1326", margin: "12px 0 6px" }}>
              No opportunities published yet
            </h3>
            <p style={{ fontSize: "14px", color: "#7882a4", margin: "0 0 16px" }}>
              Publish your first structured career role with skill proficiency level requirements.
            </p>
            <Link
              to="/provider/create-opportunity"
              style={{
                background: "#14325C",
                color: "#ffffff",
                textDecoration: "none",
                padding: "10px 22px",
                borderRadius: "9999px",
                fontSize: "14px",
                fontWeight: "700"
              }}
            >
              + Create Opportunity
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {opportunities.map((opp) => (
              <div
                key={opp.id}
                style={{
                  background: "#ffffff",
                  borderRadius: "18px",
                  border: "1px solid #e8ecf8",
                  padding: "24px",
                  boxShadow: "0 4px 14px rgba(20, 50, 92, 0.03)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "20px"
                }}
              >
                <div style={{ flex: "1 1 400px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                    <span style={{ fontSize: "11px", fontWeight: "700", background: "#EEF1F6", color: "#14325C", padding: "2px 8px", borderRadius: "9999px" }}>
                      {opp.opportunity_type}
                    </span>
                    <span style={{ fontSize: "12px", color: "#059669", fontWeight: "700" }}>● Live & Matching</span>
                  </div>

                  <h3 style={{ fontSize: "19px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px 0" }}>
                    {opp.title}
                  </h3>

                  <div style={{ fontSize: "13px", color: "#7882a4", marginBottom: "10px", display: "flex", alignItems: "center", gap: "4px", flexWrap: "wrap" }}>
                    <span>{opp.organization} &bull;</span>
                    <MapPin size={13} />
                    <span>{opp.location} &bull; Deadline: {opp.deadline ? new Date(opp.deadline).toLocaleDateString() : "Ongoing"}</span>
                  </div>

                  {Array.isArray(opp.required_skills) && opp.required_skills.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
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
                            borderRadius: "9999px"
                          }}
                        >
                          {sk.skill_name} (L{sk.required_level})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <Link
                    to="/provider/applications"
                    style={{
                      background: "#14325C",
                      color: "#ffffff",
                      textDecoration: "none",
                      padding: "10px 18px",
                      borderRadius: "9999px",
                      fontSize: "13px",
                      fontWeight: "700",
                      boxShadow: "0 4px 12px rgba(20, 50, 92, 0.25)"
                    }}
                  >
                    View Matched Shortlist
                  </Link>

                  <Link
                    to={`/opportunities/${opp.id}`}
                    style={{
                      background: "#f8f9fe",
                      border: "1px solid #e8ecf8",
                      color: "#7882a4",
                      textDecoration: "none",
                      padding: "10px 18px",
                      borderRadius: "9999px",
                      fontSize: "13px",
                      fontWeight: "600"
                    }}
                  >
                    Preview
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}