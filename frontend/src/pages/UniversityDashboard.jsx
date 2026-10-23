import { useState, useEffect } from "react";
import { CheckCircle2, ExternalLink, RefreshCw } from "lucide-react";
import Navbar from "../components/Navbar";
import { apiFetch, getCurrentUser } from "../lib/api";

export default function UniversityDashboard() {
  const user = getCurrentUser();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewingId, setReviewingId] = useState(null);
  const [actionSuccess, setActionSuccess] = useState("");

  // Review form state
  const [selectedLevels, setSelectedLevels] = useState({});
  const [feedbackMap, setFeedbackMap] = useState({});

  const loadQueue = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await apiFetch("/verifications/queue");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load verification queue");
      setQueue(data.queue || []);
    } catch (err) {
      console.error("Queue load error:", err);
      setError(err.message || "Unable to load verification queue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleReviewAction = async (verificationId, action) => {
    try {
      setReviewingId(verificationId);
      setActionSuccess("");
      const verifiedLevel = selectedLevels[verificationId] || 2;
      const feedback = feedbackMap[verificationId] || "";

      const res = await apiFetch(`/verifications/review/${verificationId}`, {
        method: "POST",
        body: JSON.stringify({
          action,
          verified_level: action === "approve" ? Number(verifiedLevel) : null,
          feedback: feedback.trim() || (action === "approve" ? "Verified and approved by university faculty." : "Project evidence did not meet minimum criteria."),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Verification review failed");

      setActionSuccess(data.message || "Review submitted successfully.");
      // Reload queue
      await loadQueue();
    } catch (err) {
      console.error("Review action error:", err);
      alert(err.message || "Failed to complete review.");
    } finally {
      setReviewingId(null);
    }
  };

  const universityName = user?.organization_name || "Partner University / Training Provider";

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "1280px", margin: "0 auto", padding: "32px 24px" }}>
        {/* Header */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{ display: "inline-block", padding: "4px 12px", background: "#EEF1F6", color: "#14325C", borderRadius: "9999px", fontSize: "12px", fontWeight: "700", marginBottom: "8px" }}>
            INSTITUTIONAL VERIFICATION PORTAL
          </div>
          <h1 style={{ fontSize: "32px", fontWeight: "800", color: "#0e1326", margin: "0 0 8px 0" }}>
            {universityName}
          </h1>
          <p style={{ fontSize: "16px", color: "#7882a4", margin: 0, maxWidth: "700px" }}>
            Certify student coursework, GitHub project repositories, and capstone deliverables into trusted proof signals for hiring partners.
          </p>
        </div>

        {/* Stats Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px", marginBottom: "36px" }}>
          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Pending Verifications</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#14325C", marginTop: "8px" }}>
              {queue.length}
            </div>
            <span style={{ fontSize: "12px", color: "#059669", fontWeight: "600" }}>Awaiting faculty sign-off</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Certified Skills Issued</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#0e1326", marginTop: "8px" }}>
              28
            </div>
            <span style={{ fontSize: "12px", color: "#7882a4" }}>Across 2024 & 2025 cohorts</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Market Alignment Score</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#F0AB00", marginTop: "8px" }}>
              91%
            </div>
            <span style={{ fontSize: "12px", color: "#7882a4" }}>Aligned to Hubtel, Zeepay & Paystack demand</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Graduate Outcome Rate</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#059669", marginTop: "8px" }}>
              84.2%
            </div>
            <span style={{ fontSize: "12px", color: "#059669" }}>+22% higher than national avg</span>
          </div>
        </div>

        {/* Action success alert */}
        {actionSuccess && (
          <div style={{ padding: "16px", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "12px", color: "#065f46", marginBottom: "24px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
            <CheckCircle2 size={16} color="#059669" /> {actionSuccess}
          </div>
        )}

        {/* Verification Queue Section */}
        <section style={{ background: "#ffffff", borderRadius: "20px", border: "1px solid #e8ecf8", padding: "28px", boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)", marginBottom: "40px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                Coursework & Capstone Verification Queue
              </h2>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0 0" }}>
                Verify student code repositories to certify verified skill levels.
              </p>
            </div>
            <button
              onClick={loadQueue}
              style={{ background: "#f8f9fe", border: "1px solid #e8ecf8", color: "#14325C", padding: "8px 16px", borderRadius: "9999px", fontSize: "13px", fontWeight: "700", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              <RefreshCw size={13} /> Refresh Queue
            </button>
          </div>

          {loading ? (
            <div style={{ padding: "40px", textAlign: "center", color: "#7882a4" }}>
              Loading submitted evidence queue...
            </div>
          ) : error ? (
            <div style={{ padding: "20px", background: "#fef2f2", color: "#b91c1c", borderRadius: "12px" }}>
              {error}
            </div>
          ) : queue.length === 0 ? (
            <div style={{ padding: "48px 20px", textAlign: "center", background: "#f8f9fe", borderRadius: "14px", border: "1px dashed #d6ddf3" }}>
              <div style={{ display: "inline-flex", padding: "14px", borderRadius: "50%", background: "#ecfdf5", color: "#059669", marginBottom: "8px" }}>
                <CheckCircle2 size={36} />
              </div>
              <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#0e1326", margin: "12px 0 6px" }}>
                All caught up!
              </h3>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: 0 }}>
                There are no pending project submissions awaiting faculty review right now.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {queue.map((item) => (
                <div
                  key={item.verification_id}
                  style={{
                    border: "1px solid #e8ecf8",
                    borderRadius: "16px",
                    padding: "20px",
                    background: "#ffffff",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326" }}>
                          {item.member_name}
                        </span>
                        <span style={{ fontSize: "12px", background: "#EEF1F6", color: "#14325C", padding: "2px 8px", borderRadius: "9999px", fontWeight: "700" }}>
                          {item.degree_name || "Student / Graduate"}
                        </span>
                      </div>
                      <span style={{ fontSize: "13px", color: "#7882a4" }}>
                        {item.member_email} &bull; {item.institution_name || "KNUST"}
                      </span>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "12px", color: "#7882a4" }}>
                        Submitted {new Date(item.submitted_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Skill & Project Evidence Details */}
                  <div style={{ background: "#f8f9fe", padding: "16px", borderRadius: "12px", border: "1px solid #e8ecf8" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                      <div>
                        <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4" }}>Target Skill:</span>{" "}
                        <strong style={{ fontSize: "15px", color: "#14325C" }}>{item.skill_name}</strong>{" "}
                        <span style={{ fontSize: "12px", color: "#7882a4" }}>({item.skill_category})</span>
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: "600", background: "#fff8e6", color: "#b45309", padding: "3px 10px", borderRadius: "9999px" }}>
                        Claimed Proficiency: Level {item.self_level} of 4
                      </span>
                    </div>

                    <div style={{ marginTop: "8px" }}>
                      <span style={{ fontSize: "13px", fontWeight: "700", color: "#0e1326" }}>Verifiable Project Proof:</span>{" "}
                      <span style={{ fontSize: "13px", color: "#2a324b" }}>{item.evidence_title}</span>
                    </div>

                    {item.evidence_url && (
                      <div style={{ marginTop: "6px" }}>
                        <a
                          href={item.evidence_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: "13px", color: "#14325C", fontWeight: "700", display: "inline-flex", alignItems: "center", gap: "6px", textDecoration: "underline" }}
                        >
                          <ExternalLink size={14} /> Inspect Repository / Project Proof ({item.evidence_url}) &rarr;
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Review Actions */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "14px", paddingTop: "8px", borderTop: "1px solid #f1f4fa" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, minWidth: "260px" }}>
                      <label style={{ fontSize: "13px", fontWeight: "700", color: "#0e1326" }}>
                        Certified Level:
                      </label>
                      <select
                        value={selectedLevels[item.verification_id] || item.self_level || 2}
                        onChange={(e) => setSelectedLevels({ ...selectedLevels, [item.verification_id]: e.target.value })}
                        style={{ padding: "6px 12px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "13px", fontWeight: "600" }}
                      >
                        <option value={1}>Level 1: Novice / Foundations</option>
                        <option value={2}>Level 2: Competent Practitioner</option>
                        <option value={3}>Level 3: Proficient / Production-Ready</option>
                        <option value={4}>Level 4: Advanced / Expert</option>
                      </select>
                    </div>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        onClick={() => handleReviewAction(item.verification_id, "reject")}
                        disabled={reviewingId === item.verification_id}
                        style={{ background: "#ffffff", border: "1px solid #fca5a5", color: "#dc2626", padding: "8px 16px", borderRadius: "9999px", fontSize: "13px", fontWeight: "700", cursor: "pointer" }}
                      >
                        Request Revision
                      </button>
                      <button
                        onClick={() => handleReviewAction(item.verification_id, "approve")}
                        disabled={reviewingId === item.verification_id}
                        style={{ background: "#14325C", border: "none", color: "#ffffff", padding: "8px 20px", borderRadius: "9999px", fontSize: "13px", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 12px rgba(20, 50, 92, 0.25)", display: "inline-flex", alignItems: "center", gap: "6px" }}
                      >
                        {reviewingId === item.verification_id ? (
                          "Certifying..."
                        ) : (
                          <>
                            <CheckCircle2 size={14} /> Certify Skill & Sign Off
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Industry Demand Insights Section */}
        <section style={{ background: "#ffffff", borderRadius: "20px", border: "1px solid #e8ecf8", padding: "28px", boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)" }}>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px 0" }}>
            Labor Market Demand Radar (Ghanaian Industry Insights)
          </h2>
          <p style={{ fontSize: "14px", color: "#7882a4", margin: "0 0 20px 0" }}>
            Real-time skills required by verified employers (Hubtel, Zeepay, mPharma, Paystack) to guide university curriculum and capstone projects.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
            <div style={{ padding: "18px", background: "#f8f9fe", borderRadius: "14px", border: "1px solid #e8ecf8" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <strong style={{ color: "#0e1326" }}>React.js & Frontend Architecture</strong>
                <span style={{ color: "#14325C", fontWeight: "700" }}>75% of roles</span>
              </div>
              <div style={{ height: "8px", background: "#EEF1F6", borderRadius: "9999px", overflow: "hidden" }}>
                <div style={{ width: "75%", height: "100%", background: "#14325C", borderRadius: "9999px" }}></div>
              </div>
              <span style={{ fontSize: "12px", color: "#7882a4", marginTop: "6px", display: "inline-block" }}>Hubtel, Paystack require Level 3+</span>
            </div>

            <div style={{ padding: "18px", background: "#f8f9fe", borderRadius: "14px", border: "1px solid #e8ecf8" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <strong style={{ color: "#0e1326" }}>PostgreSQL & Database Design</strong>
                <span style={{ color: "#14325C", fontWeight: "700" }}>65% of roles</span>
              </div>
              <div style={{ height: "8px", background: "#EEF1F6", borderRadius: "9999px", overflow: "hidden" }}>
                <div style={{ width: "65%", height: "100%", background: "#14325C", borderRadius: "9999px" }}></div>
              </div>
              <span style={{ fontSize: "12px", color: "#7882a4", marginTop: "6px", display: "inline-block" }}>Hubtel, mPharma require Level 2-3</span>
            </div>

            <div style={{ padding: "18px", background: "#f8f9fe", borderRadius: "14px", border: "1px solid #e8ecf8" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <strong style={{ color: "#0e1326" }}>Flutter & Mobile Money APIs</strong>
                <span style={{ color: "#14325C", fontWeight: "700" }}>50% of roles</span>
              </div>
              <div style={{ height: "8px", background: "#EEF1F6", borderRadius: "9999px", overflow: "hidden" }}>
                <div style={{ width: "50%", height: "100%", background: "#14325C", borderRadius: "9999px" }}></div>
              </div>
              <span style={{ fontSize: "12px", color: "#7882a4", marginTop: "6px", display: "inline-block" }}>Zeepay requires Level 3</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
