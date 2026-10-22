import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { getCurrentUser } from "../lib/api";

export default function ProviderProfile() {
  const user = getCurrentUser();
  const orgName = user?.organization_name || user?.full_name || "Hubtel Ghana";
  const email = user?.email || "talent@hubtel.com";

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1000px", margin: "0 auto", padding: "36px 24px" }}>
        <div style={{ marginBottom: "28px" }}>
          <Link
            to="/provider"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#14325C", textDecoration: "none", fontSize: "14px", fontWeight: "700", marginBottom: "12px" }}
          >
            &larr; Partner Dashboard
          </Link>
          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px" }}>
            Hiring Partner Profile
          </h1>
          <p style={{ fontSize: "15px", color: "#7882a4", margin: 0 }}>
            Manage your organization information and verification status on MERIT-CORE.
          </p>
        </div>

        <section style={{ background: "#ffffff", borderRadius: "20px", border: "1px solid #e8ecf8", padding: "32px", boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "32px", paddingBottom: "24px", borderBottom: "1px solid #f1f4fa" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                background: "#14325C",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                fontWeight: "800",
              }}
            >
              {orgName.slice(0, 2).toUpperCase()}
            </div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                  {orgName}
                </h2>
                <span style={{ background: "#ecfdf5", color: "#059669", fontSize: "12px", fontWeight: "700", padding: "3px 10px", borderRadius: "9999px", display: "inline-flex", alignItems: "center", gap: "5px" }}>
                  <CheckCircle2 size={13} color="#059669" /> Verified Hiring Partner
                </span>
              </div>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                Ghana Tech & Financial Services Ecosystem
              </p>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "28px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4", marginBottom: "6px" }}>
                Organization Name
              </label>
              <input
                type="text"
                value={orgName}
                readOnly
                style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e8ecf8", background: "#f8f9fe", color: "#0e1326", fontWeight: "600" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4", marginBottom: "6px" }}>
                Partner Contact Email
              </label>
              <input
                type="email"
                value={email}
                readOnly
                style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e8ecf8", background: "#f8f9fe", color: "#0e1326", fontWeight: "600" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4", marginBottom: "6px" }}>
                Headquarters
              </label>
              <input
                type="text"
                value="Accra, Ghana"
                readOnly
                style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e8ecf8", background: "#f8f9fe", color: "#0e1326", fontWeight: "600" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4", marginBottom: "6px" }}>
                Partner Type
              </label>
              <input
                type="text"
                value="Technology / Fintech Enterprise"
                readOnly
                style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e8ecf8", background: "#f8f9fe", color: "#0e1326", fontWeight: "600" }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4", marginBottom: "6px" }}>
              About Organization
            </label>
            <textarea
              rows={4}
              readOnly
              value={`${orgName} hires early-career and experienced technology talent based on verifiable skill proof, practical repositories, and university verification.`}
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e8ecf8", background: "#f8f9fe", color: "#2a324b", lineHeight: "1.6", boxSizing: "border-box" }}
            />
          </div>
        </section>
      </main>
    </div>
  );
}