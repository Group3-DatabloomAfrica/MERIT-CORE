import Navbar from "../components/Navbar";
import { getCurrentUser } from "../lib/api";

export default function ProviderDashboard() {
  const user = getCurrentUser();
  const orgName = user?.organization_name || user?.full_name || "Hubtel Ghana";

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1280px", margin: "0 auto", padding: "32px 24px" }}>
        {/* Welcome Banner */}
        <section
          style={{
            background: "linear-gradient(135deg, #14325C 0%, #14325C 100%)",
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
        </section>

        {/* Stats Row */}
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px", marginBottom: "36px" }}>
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
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#F0AB00", marginTop: "6px" }}>
              -65%
            </div>
            <span style={{ fontSize: "12px", color: "#7882a4" }}>Vs traditional CV filtering</span>
          </div>
        </section>

        {/* Rebuild Notice */}
        <section
          style={{
            background: "#ffffff",
            borderRadius: "20px",
            border: "1px solid #e8ecf8",
            padding: "40px 28px",
            textAlign: "center",
            boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)",
          }}
        >
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: "0 0 8px 0" }}>
            Your dashboard is being rebuilt for the new skill-verification flow — coming soon
          </h2>
          <p style={{ fontSize: "14px", color: "#7882a4", margin: 0 }}>
            Role postings and candidate shortlists will return here once the verified-skill experience is complete.
          </p>
        </section>
      </main>
    </div>
  );
}
