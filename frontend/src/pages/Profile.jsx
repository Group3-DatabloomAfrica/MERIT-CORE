import { useState, useEffect } from "react";
import { CheckCircle2, Clock, FolderOpen, ExternalLink } from "lucide-react";
import Navbar from "../components/Navbar";
import { getCurrentUser, apiFetch } from "../lib/api";

export default function Profile() {
  const user = getCurrentUser();
  const [skills, setSkills] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  // New Skill Form State
  const [newSkill, setNewSkill] = useState({
    skill_id: "",
    self_level: 2,
    evidence_title: "",
    evidence_url: "",
    evidence_type: "github_repo",
    assign_org_id: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      if (!user?.id) return;

      const [skillsRes, catalogRes] = await Promise.all([
        apiFetch(`/skills/member/${user.id}`),
        apiFetch("/skills"),
      ]);

      const skillsData = await skillsRes.json();
      const catalogData = await catalogRes.json();

      if (skillsData.success) setSkills(skillsData.skills || []);
      if (catalogData.success) setCatalog(catalogData.skills || []);
    } catch (err) {
      console.error("Profile load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setMessage("");

      if (!newSkill.skill_id) {
        alert("Please select a skill from the catalog.");
        return;
      }

      const res = await apiFetch("/skills/member", {
        method: "POST",
        body: JSON.stringify({
          skill_id: Number(newSkill.skill_id),
          self_level: Number(newSkill.self_level),
          evidence_title: newSkill.evidence_title,
          evidence_url: newSkill.evidence_url,
          evidence_type: newSkill.evidence_type,
          assign_org_id: newSkill.assign_org_id ? Number(newSkill.assign_org_id) : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit skill");

      setMessage("Skill and project evidence successfully submitted for verification!");
      setShowAddModal(false);
      setNewSkill({
        skill_id: "",
        self_level: 2,
        evidence_title: "",
        evidence_url: "",
        evidence_type: "github_repo",
        assign_org_id: "",
      });
      await loadData();
    } catch (err) {
      alert(err.message || "Failed to add skill.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === "verified") {
      return {
        label: "Verified by University",
        bg: "#ecfdf5",
        color: "#059669",
        border: "#a7f3d0",
      };
    }
    if (status === "pending") {
      return {
        label: "Pending Faculty Review",
        bg: "#fff8e6",
        color: "#b45309",
        border: "#fde68a",
      };
    }
    return {
      label: "Self-Reported",
      bg: "#f3f4f6",
      color: "#4b5563",
      border: "#e5e7eb",
    };
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1100px", margin: "0 auto", padding: "36px 24px" }}>
        {/* Profile Card Header */}
        <section
          style={{
            background: "#ffffff",
            borderRadius: "20px",
            border: "1px solid #e8ecf8",
            padding: "32px",
            boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)",
            marginBottom: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div
              style={{
                width: "72px",
                height: "72px",
                background: "linear-gradient(135deg, #14325C 0%, #14325C 100%)",
                color: "#ffffff",
                fontSize: "26px",
                fontWeight: "800",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 6px 18px rgba(20, 50, 92, 0.25)",
              }}
            >
              {user?.full_name ? user.full_name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase() : "MC"}
            </div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                  {user?.full_name || "Verified Member"}
                </h1>
                <span
                  style={{
                    background: "#EEF1F6",
                    color: "#14325C",
                    fontSize: "12px",
                    fontWeight: "700",
                    padding: "3px 10px",
                    borderRadius: "9999px",
                  }}
                >
                  Proof-Based Profile
                </span>
              </div>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                {user?.email} &bull; Ghana Career Ecosystem Member
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            style={{
              background: "#14325C",
              color: "#ffffff",
              border: "none",
              padding: "10px 22px",
              borderRadius: "9999px",
              fontSize: "14px",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(20, 50, 92, 0.3)",
            }}
          >
            + Add Skill & Submit Evidence
          </button>
        </section>

        {message && (
          <div
            style={{
              padding: "16px",
              background: "#ecfdf5",
              border: "1px solid #a7f3d0",
              borderRadius: "12px",
              color: "#065f46",
              marginBottom: "24px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <CheckCircle2 size={18} color="#059669" />
            <span>{message}</span>
          </div>
        )}

        {/* Verified Skills Portfolio Section */}
        <section
          style={{
            background: "#ffffff",
            borderRadius: "20px",
            border: "1px solid #e8ecf8",
            padding: "32px",
            boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                Verified Skills Portfolio & Project Evidence
              </h2>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                Skills backed by code repositories and certified by university faculty—no CV buzzwords.
              </p>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: "40px", textAlign: "center", color: "#7882a4" }}>
              Loading verified portfolio...
            </div>
          ) : skills.length === 0 ? (
            <div
              style={{
                padding: "48px 24px",
                textAlign: "center",
                background: "#f8f9fe",
                borderRadius: "16px",
                border: "1px dashed #d6ddf3",
              }}
            >
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
                <FolderOpen size={42} color="#7882a4" />
              </div>
              <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0e1326", margin: "12px 0 6px" }}>
                No verified skills added yet
              </h3>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "0 0 16px" }}>
                Connect your GitHub repositories, capstone projects, or coursework to prove your skills to Ghanaian employers.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                style={{
                  background: "#14325C",
                  color: "#ffffff",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: "9999px",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                + Add First Skill
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {skills.map((s) => {
                const badge = getStatusBadge(s.verification_status);
                return (
                  <div
                    key={s.id}
                    style={{
                      border: "1px solid #e8ecf8",
                      borderRadius: "16px",
                      padding: "20px",
                      background: "#ffffff",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: "16px",
                    }}
                  >
                    <div style={{ flex: "1 1 300px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                        <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                          {s.skill_name}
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
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          {s.verification_status === "verified" ? (
                            <CheckCircle2 size={12} color="#059669" />
                          ) : s.verification_status === "pending" ? (
                            <Clock size={12} color="#b45309" />
                          ) : null}
                          {badge.label}
                        </span>
                      </div>

                      <div style={{ fontSize: "13px", color: "#7882a4", marginBottom: "8px" }}>
                        Category: <strong style={{ color: "#2a324b" }}>{s.skill_category}</strong> &bull; Level:{" "}
                        <strong style={{ color: "#14325C" }}>
                          Level {s.verified_level || s.self_level} of 4
                        </strong>{" "}
                        ({(s.verified_level || s.self_level) >= 3 ? "Production-Ready / Proficient" : "Competent Practitioner"})
                      </div>

                      {s.evidence_title && (
                        <div style={{ fontSize: "13px", color: "#0e1326", marginTop: "4px" }}>
                          <strong>Project Evidence:</strong> {s.evidence_title}
                        </div>
                      )}

                      {s.evidence_url && (
                        <div style={{ marginTop: "6px" }}>
                          <a
                            href={s.evidence_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: "13px",
                              color: "#14325C",
                              fontWeight: "700",
                              textDecoration: "underline",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            <ExternalLink size={13} /> View Code Repository ({s.evidence_url}) &rarr;
                          </a>
                        </div>
                      )}

                      {s.verifier_notes && (
                        <div
                          style={{
                            marginTop: "8px",
                            padding: "8px 12px",
                            background: "#EEF1F6",
                            borderRadius: "8px",
                            fontSize: "12px",
                            color: "#14325C",
                          }}
                        >
                          <strong>Faculty Sign-off:</strong> {s.verifier_notes}
                        </div>
                      )}
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "12px",
                          background: s.verification_status === "verified" ? "#EEF1F6" : "#f8f9fe",
                          color: s.verification_status === "verified" ? "#14325C" : "#7882a4",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: "800",
                          fontSize: "14px",
                          border: "1px solid #e8ecf8",
                        }}
                      >
                        <span>L{s.verified_level || s.self_level}</span>
                        <span style={{ fontSize: "9px", fontWeight: "600" }}>SCORE</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Modal: Add Skill & Submit Evidence */}
        {showAddModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(14, 19, 38, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 2000,
              padding: "20px",
            }}
          >
            <div
              style={{
                background: "#ffffff",
                borderRadius: "20px",
                maxWidth: "560px",
                width: "100%",
                padding: "32px",
                boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h3 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                  Submit Verifiable Project Evidence
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  style={{ background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: "#7882a4" }}
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleAddSkill}>
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "6px" }}>
                    Select Skill from Catalog *
                  </label>
                  <select
                    value={newSkill.skill_id}
                    onChange={(e) => setNewSkill({ ...newSkill, skill_id: e.target.value })}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "14px" }}
                  >
                    <option value="">-- Choose skill --</option>
                    {catalog.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "6px" }}>
                    Claimed Proficiency Level (1-4) *
                  </label>
                  <select
                    value={newSkill.self_level}
                    onChange={(e) => setNewSkill({ ...newSkill, self_level: e.target.value })}
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "14px" }}
                  >
                    <option value={1}>Level 1: Novice / Foundations</option>
                    <option value={2}>Level 2: Competent Practitioner</option>
                    <option value={3}>Level 3: Proficient / Production-Ready</option>
                    <option value={4}>Level 4: Advanced / Expert</option>
                  </select>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "6px" }}>
                    Project Evidence Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Ghana E-Commerce Merchant API (Capstone)"
                    value={newSkill.evidence_title}
                    onChange={(e) => setNewSkill({ ...newSkill, evidence_title: e.target.value })}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "14px" }}
                  />
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "6px" }}>
                    Verifiable URL (GitHub Repository or Live Demo) *
                  </label>
                  <input
                    type="url"
                    placeholder="https://github.com/yourusername/project"
                    value={newSkill.evidence_url}
                    onChange={(e) => setNewSkill({ ...newSkill, evidence_url: e.target.value })}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "14px" }}
                  />
                </div>

                <div style={{ marginBottom: "24px" }}>
                  <label style={{ display: "block", fontSize: "13px", fontWeight: "700", marginBottom: "6px" }}>
                    Verifying Institution (Optional)
                  </label>
                  <select
                    value={newSkill.assign_org_id}
                    onChange={(e) => setNewSkill({ ...newSkill, assign_org_id: e.target.value })}
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "14px" }}
                  >
                    <option value="">-- Select University Verifier --</option>
                    <option value="5">Kwame Nkrumah University of Science and Technology (KNUST)</option>
                    <option value="6">University of Ghana (UG Legon)</option>
                    <option value="7">Ashesi University</option>
                    <option value="8">ALX Africa Ghana</option>
                  </select>
                  <p style={{ fontSize: "12px", color: "#7882a4", margin: "4px 0 0" }}>
                    Submitting sends your project repository directly to university faculty for verification.
                  </p>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    style={{ background: "#f8f9fe", border: "1px solid #d6ddf3", padding: "10px 18px", borderRadius: "9999px", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{ background: "#14325C", color: "#ffffff", border: "none", padding: "10px 22px", borderRadius: "9999px", fontSize: "14px", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.3)" }}
                  >
                    {submitting ? "Submitting..." : "Submit for Verification"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}