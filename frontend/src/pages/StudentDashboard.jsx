import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import { InstallButton, IosInstallHint } from "../components/InstallPrompt";
import { getCurrentUser, apiFetch } from "../lib/api";
import { Check, X } from "lucide-react";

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
  minHeight: "44px",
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

const ghostButtonStyle = {
  minHeight: "44px",
  padding: "10px 18px",
  background: "transparent",
  border: "1px solid #d6ddf3",
  borderRadius: "9999px",
  fontSize: "13px",
  fontWeight: "700",
  color: "#7882a4",
  cursor: "pointer",
};

export default function StudentDashboard() {
  const user = getCurrentUser();
  const firstName = user?.full_name ? user.full_name.split(" ")[0] : "Member";

  const [catalog, setCatalog] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Claim-a-skill form
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [claimEvidenceUrl, setClaimEvidenceUrl] = useState("");
  const [claiming, setClaiming] = useState(false);

  // Inline evidence-link editing
  const [editingId, setEditingId] = useState(null);
  const [editEvidenceValue, setEditEvidenceValue] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Assessment state
  const [assessmentClaimId, setAssessmentClaimId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [assessing, setAssessing] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);

  // Skill Passport state
  const [passport, setPassport] = useState(null);
  const [generatingPassport, setGeneratingPassport] = useState(false);
  const [visibleSkillIds, setVisibleSkillIds] = useState(new Set());
  const [savingVisibility, setSavingVisibility] = useState(false);

  const loadClaims = async () => {
    const res = await apiFetch("/skills/my-claims");
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to load your skill claims.");
    setClaims(data.claims || []);
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const [catalogRes, claimsRes] = await Promise.all([
          apiFetch("/skills"),
          apiFetch("/skills/my-claims"),
        ]);

        const catalogData = await catalogRes.json();
        const claimsData = await claimsRes.json();

        if (!catalogRes.ok) {
          throw new Error(catalogData.message || "Failed to load the skills catalog.");
        }
        if (!claimsRes.ok) {
          throw new Error(claimsData.message || "Failed to load your skill claims.");
        }

        if (!active) return;
        setCatalog(catalogData.skills || []);
        setClaims(claimsData.claims || []);
      } catch (err) {
        if (active) setError(err.message || "Something went wrong loading your dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const handleClaim = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!selectedSkillId) {
      setError("Please choose a skill to claim.");
      return;
    }

    try {
      setClaiming(true);
      const res = await apiFetch("/skills/claim", {
        method: "POST",
        body: JSON.stringify({
          skill_id: Number(selectedSkillId),
          evidence_url: claimEvidenceUrl.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not claim that skill.");

      setSelectedSkillId("");
      setClaimEvidenceUrl("");
      setNotice("Skill claimed. You can add or update your evidence link below.");
      await loadClaims();
    } catch (err) {
      setError(err.message || "Could not claim that skill.");
    } finally {
      setClaiming(false);
    }
  };

  const startEdit = (claim) => {
    setEditingId(claim.id);
    setEditEvidenceValue(claim.evidence_url || "");
    setError("");
    setNotice("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditEvidenceValue("");
  };

  const handleSaveEvidence = async (claimId) => {
    try {
      setSavingEdit(true);
      setError("");
      setNotice("");

      const res = await apiFetch(`/skills/claim/${claimId}`, {
        method: "PATCH",
        body: JSON.stringify({ evidence_url: editEvidenceValue.trim() || null }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not save the evidence link.");

      cancelEdit();
      setNotice("Evidence link saved.");
      await loadClaims();
    } catch (err) {
      setError(err.message || "Could not save the evidence link.");
    } finally {
      setSavingEdit(false);
    }
  };

  const removeClaim = async (claimId) => {
    if (!window.confirm("Remove this skill claim? This cannot be undone.")) {
      return;
    }
    setError("");
    setNotice("");
    try {
      const res = await apiFetch(`/skills/claim/${claimId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove skill claim.");
      setNotice("Skill claim removed.");
      await loadClaims();
    } catch (err) {
      setError(err.message || "Could not remove skill claim.");
    }
  };

  const startAssessment = async (claim) => {
    setError("");
    setNotice("");
    setAssessmentResult(null);
    setAssessmentClaimId(claim.id);
    setCurrentQuestion(null);
    setAssessing(true);
    try {
      const res = await apiFetch(`/assessments/question/${claim.skill_id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No assessment question available for this skill.");
      setCurrentQuestion(data.question || null);
    } catch (err) {
      setError(err.message || "Could not load assessment question.");
      setAssessmentClaimId(null);
    } finally {
      setAssessing(false);
    }
  };

  const cancelAssessment = () => {
    setAssessmentClaimId(null);
    setCurrentQuestion(null);
    setAssessmentResult(null);
    setError("");
    setNotice("");
  };

  const submitAssessment = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setAssessmentResult(null);
    if (!currentQuestion || !assessmentClaimId) return;

    setAssessing(true);
    try {
      const selectedOptionId = e.target.elements.selected_option.value;
      const res = await apiFetch("/assessments/submit", {
        method: "POST",
        body: JSON.stringify({
          member_skill_id: assessmentClaimId,
          question_set_id: [currentQuestion.id],
          submitted_answers: { [String(currentQuestion.id)]: selectedOptionId },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Assessment submission failed.");

      setAssessmentResult({
        passed: data.passed === true,
        message: data.message || (data.passed === true ? "Assessment passed!" : "Assessment not passed."),
      });

      if (data.passed === true) {
        setNotice("Assessment passed — skill marked as verified.");
        await loadClaims();
      }
    } catch (err) {
      setError(err.message || "Could not submit assessment.");
    } finally {
      setAssessing(false);
    }
  };

  const normalizeOptions = (answerOptions) => {
    if (!answerOptions) return [];
    if (Array.isArray(answerOptions)) {
      return answerOptions.map((opt, i) => {
        if (typeof opt === "string") return { id: String(i), text: opt };
        return {
          id: String(opt.id ?? opt.option_id ?? i),
          text: opt.text ?? opt.label ?? String(opt),
        };
      });
    }
    if (typeof answerOptions === "object") {
      return Object.entries(answerOptions).map(([id, text]) => ({ id, text: String(text) }));
    }
    return [];
  };

  const generatePassport = async () => {
    setError("");
    setNotice("");
    setGeneratingPassport(true);
    try {
      const res = await apiFetch("/passport/generate", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to generate skill passport.");
      setPassport(data.passport || null);
      setNotice("Skill passport generated.");
      // Initialize visible skills with all current claim ids
      const ids = new Set((claims || []).map((c) => String(c.id)));
      setVisibleSkillIds(ids);
    } catch (err) {
      setError(err.message || "Could not generate skill passport.");
    } finally {
      setGeneratingPassport(false);
    }
  };

  const handleVisibilitySave = async () => {
    setError("");
    setNotice("");
    setSavingVisibility(true);
    try {
      const res = await apiFetch("/passport/visibility", {
        method: "PATCH",
        body: JSON.stringify({ visible_skill_ids: Array.from(visibleSkillIds) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update passport visibility.");
      setNotice("Passport visibility updated.");
      setPassport(data.passport || passport);
    } catch (err) {
      setError(err.message || "Could not update passport visibility.");
    } finally {
      setSavingVisibility(false);
    }
  };

  const toggleVisibleSkill = (skillId) => {
    const next = new Set(visibleSkillIds);
    if (next.has(skillId)) next.delete(skillId);
    else next.add(skillId);
    setVisibleSkillIds(next);
  };

  const totalClaims = claims.length;
  const verifiedCount = claims.filter((c) => c.tier === "verified").length;
  const declaredCount = totalClaims - verifiedCount;

  const groupedCatalog = catalog.reduce((acc, skill) => {
    const key = skill.category || "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(skill);
    return acc;
  }, {});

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
              PROOF-BASED CAREER HUB
            </div>
            <h1 style={{ fontSize: "32px", fontWeight: "800", margin: "0 0 8px 0" }}>
              Welcome back, {firstName}
            </h1>
            <p style={{ fontSize: "16px", color: "#EEF1F6", margin: 0, maxWidth: "620px", lineHeight: "1.5" }}>
              Claim the skills you can do, back them with a link to your evidence, and build
              proof that Hiring Partners can trust.
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <a
              href="#claim-skill"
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
              + Claim a Skill
            </a>
            <InstallButton />
          </div>
        </section>

        <IosInstallHint />

        {/* Metrics Row */}
        <section
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "32px" }}
        >
          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Total Claims</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#14325C", marginTop: "6px" }}>{totalClaims}</div>
            <span style={{ fontSize: "12px", color: "#7882a4", fontWeight: "600" }}>Skills you have claimed</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Verified</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#14325C", marginTop: "6px" }}>{verifiedCount}</div>
            <span style={{ fontSize: "12px", color: "#7882a4", fontWeight: "600" }}>Passed skill assessment</span>
          </div>

          <div style={{ background: "#ffffff", padding: "24px", borderRadius: "18px", border: "1px solid #e8ecf8", boxShadow: "0 4px 14px rgba(20, 50, 92, 0.04)" }}>
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4" }}>Declared</span>
            <div style={{ fontSize: "32px", fontWeight: "800", color: "#14325C", marginTop: "6px" }}>{declaredCount}</div>
            <span style={{ fontSize: "12px", color: "#7882a4", fontWeight: "600" }}>Awaiting verification</span>
          </div>
        </section>

        {/* Feedback */}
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

        {/* Claim a Skill */}
        <section id="claim-skill" style={cardStyle}>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px" }}>
            Claim a Skill
          </h2>
          <p style={{ fontSize: "14px", color: "#7882a4", margin: "0 0 20px" }}>
            Pick a skill you can do. Claims start as <strong>Declared</strong> and can become{" "}
            <strong>Verified</strong> by passing a skill assessment.
          </p>

          <form onSubmit={handleClaim}>
            <div style={{ marginBottom: "16px" }}>
              <label style={labelStyle} htmlFor="skill-select">
                Skill
              </label>
              <select
                id="skill-select"
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                style={inputStyle}
                disabled={loading || catalog.length === 0}
              >
                <option value="">
                  {catalog.length === 0 ? "No skills available" : "Select a skill to claim"}
                </option>
                {Object.entries(groupedCatalog).map(([category, items]) => (
                  <optgroup key={category} label={category}>
                    {items.map((skill) => (
                      <option key={skill.id} value={skill.id}>
                        {skill.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={labelStyle} htmlFor="claim-evidence">
                Evidence link (optional)
              </label>
              <input
                id="claim-evidence"
                type="url"
                value={claimEvidenceUrl}
                onChange={(e) => setClaimEvidenceUrl(e.target.value)}
                placeholder="e.g. a portfolio, repo, certificate, or written sample — your choice"
                style={inputStyle}
              />
              <span style={{ display: "block", fontSize: "12px", color: "#7882a4", marginTop: "6px" }}>
                Add a link to evidence of this skill. You can change it any time.
              </span>
            </div>

            <button type="submit" style={primaryButtonStyle(claiming)} disabled={claiming}>
              {claiming ? "Claiming..." : "Claim Skill"}
            </button>
          </form>
        </section>

        {/* My Claims */}
        <section style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                My Claims
              </h2>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                Your claimed skills, their tier, and the evidence link attached to each.
              </p>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: "24px", textAlign: "center", color: "#7882a4" }}>Loading your claims...</div>
          ) : claims.length === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", background: "#f8f9fe", borderRadius: "12px" }}>
              <p style={{ margin: "0 0 12px", color: "#7882a4" }}>You haven{"\u2019"}t claimed any skills yet.</p>
              <a href="#claim-skill" style={{ color: "#14325C", fontWeight: "700" }}>
                + Claim your first skill
              </a>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {claims.map((claim) => {
                const isVerified = claim.tier === "verified";
                const isEditing = editingId === claim.id;

                return (
                  <div
                    key={claim.id}
                    style={{
                      padding: "18px",
                      borderRadius: "14px",
                      border: "1px solid #e8ecf8",
                      background: "#ffffff",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <strong style={{ fontSize: "15px", color: "#0e1326" }}>{claim.skill_name}</strong>
                          <span
                            style={{
                              background: isVerified ? "#F0AB00" : "#F1F4FA",
                              color: isVerified ? "#0E1326" : "#5B6478",
                              fontSize: "11px",
                              fontWeight: "800",
                              padding: "2px 8px",
                              borderRadius: "9999px",
                              border: isVerified ? "none" : "1px solid #5B6478",
                              textTransform: "uppercase",
                              letterSpacing: "0.5px",
                            }}
                          >
                            {claim.display_label || (isVerified ? "VERIFIED" : "Declared")}
                          </span>
                        </div>
                        <span style={{ fontSize: "12px", color: "#7882a4", marginTop: "6px", display: "block" }}>
                          {claim.skill_category || "Uncategorised"}
                        </span>
                      </div>

                    {!isEditing && (
                      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                        <button type="button" onClick={() => startEdit(claim)} style={ghostButtonStyle}>
                          {claim.evidence_url ? "Edit evidence" : "Add evidence"}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeClaim(claim.id)}
                          style={{
                            ...ghostButtonStyle,
                            color: "#b91c1c",
                            borderColor: "#fecaca",
                          }}
                        >
                          Remove
                        </button>
                        {!isVerified && (
                          <button
                            type="button"
                            onClick={() => startAssessment(claim)}
                            disabled={assessing}
                            style={{
                              ...ghostButtonStyle,
                              color: "#14325C",
                              borderColor: "#14325C",
                            }}
                          >
                            {assessing && assessmentClaimId === claim.id ? "Loading..." : "Take Assessment"}
                          </button>
                        )}
                      </div>
                    )}
                    {assessmentClaimId === claim.id && (
                      <div style={{ marginTop: "14px", padding: "12px", background: "#EEF1F6", borderRadius: "12px", border: "1px solid #e8ecf8" }}>
                        {assessmentResult ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                            <div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 14px",
                                borderRadius: "10px",
                                fontSize: "13px",
                                fontWeight: "800",
                                textTransform: "uppercase",
                                letterSpacing: "0.4px",
                                background: assessmentResult.passed ? "#ECFDF5" : "#FEF2F2",
                                color: assessmentResult.passed ? "#065F46" : "#991B1B",
                                border: "1px solid",
                                borderColor: assessmentResult.passed ? "#BBF7D0" : "#FECACA",
                                width: "fit-content",
                              }}
                            >
                              {assessmentResult.passed ? (
                                <Check size={14} strokeWidth={2.5} />
                              ) : (
                                <X size={14} strokeWidth={2.5} />
                              )}
                              {assessmentResult.passed ? "ASSESSMENT PASSED" : "ASSESSMENT NOT PASSED"}
                            </div>
                            <div style={{ fontSize: "13px", color: "#7882a4", marginBottom: "4px" }}>
                              {assessmentResult.message}
                            </div>
                            <button
                              type="button"
                              onClick={cancelAssessment}
                              style={{
                                ...ghostButtonStyle,
                                marginRight: "8px",
                              }}
                            >
                              Close
                            </button>
                            {!assessmentResult.passed && (
                              <button
                                type="button"
                                onClick={() => startAssessment(claim)}
                                disabled={assessing}
                                style={{ ...ghostButtonStyle }}
                              >
                                Retry Assessment
                              </button>
                            )}
                          </div>
                        ) : currentQuestion ? (
                          <form onSubmit={submitAssessment}>
                            <div style={{ fontSize: "14px", fontWeight: "700", marginBottom: "8px", color: "#0e1326" }}>
                              Assessment Question
                            </div>
                            <div style={{ fontSize: "13px", color: "#7882a4", marginBottom: "12px" }}>
                              {currentQuestion.scenario_text}
                            </div>
                            {normalizeOptions(currentQuestion.answer_options).map((opt) => (
                              <label
                                key={opt.id}
                                style={{
                                  display: "block",
                                  padding: "8px 12px",
                                  marginBottom: "8px",
                                  background: "#ffffff",
                                  border: "1px solid #d6ddf3",
                                  borderRadius: "8px",
                                  cursor: "pointer",
                                  fontSize: "13px",
                                }}
                              >
                                <input
                                  type="radio"
                                  name="selected_option"
                                  value={opt.id}
                                  required
                                  style={{ marginRight: "8px" }}
                                />
                                {opt.text}
                              </label>
                            ))}
                            <button
                              type="submit"
                              disabled={assessing}
                              style={{
                                ...primaryButtonStyle(assessing),
                                marginTop: "10px",
                              }}
                            >
                              {assessing ? "Submitting..." : "Submit Answer"}
                            </button>
                            <button
                              type="button"
                              onClick={cancelAssessment}
                              style={{
                                ...ghostButtonStyle,
                                marginLeft: "8px",
                                marginTop: "10px",
                              }}
                            >
                              Cancel
                            </button>
                          </form>
                        ) : (
                          <div style={{ color: "#7882a4", fontSize: "13px" }}>Loading question...</div>
                        )}
                      </div>
                    )}
                    </div>

                    {!isEditing && (
                      <div style={{ marginTop: "12px", fontSize: "13px" }}>
                        {claim.evidence_url ? (
                          <a
                            href={claim.evidence_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#14325C", fontWeight: "600", wordBreak: "break-all" }}
                          >
                            {claim.evidence_url}
                          </a>
                        ) : (
                          <span style={{ color: "#7882a4" }}>No evidence link yet.</span>
                        )}
                      </div>
                    )}

                    {isEditing && (
                      <div style={{ marginTop: "14px" }}>
                        <label style={labelStyle} htmlFor={`evidence-${claim.id}`}>
                          Evidence link
                        </label>
                        <input
                          id={`evidence-${claim.id}`}
                          type="url"
                          value={editEvidenceValue}
                          onChange={(e) => setEditEvidenceValue(e.target.value)}
                          placeholder="https://..."
                          style={inputStyle}
                        />
                        <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            onClick={() => handleSaveEvidence(claim.id)}
                            disabled={savingEdit}
                            style={primaryButtonStyle(savingEdit)}
                          >
                            {savingEdit ? "Saving..." : "Save evidence"}
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            disabled={savingEdit}
                            style={ghostButtonStyle}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Skill Passport */}
        <section style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "8px" }}>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                Skill Passport
              </h2>
              <p style={{ fontSize: "14px", color: "#7882a4", margin: "4px 0 0" }}>
                Generate a shareable public link showing your verified skills. Control which
                skills are visible to Hiring Partners.
              </p>
            </div>
          </div>

          {!passport ? (
            <div style={{ padding: "24px", textAlign: "center", background: "#f8f9fe", borderRadius: "12px" }}>
              <p style={{ margin: "0 0 16px", color: "#7882a4" }}>
                You haven't generated a Skill Passport yet.
              </p>
              <button
                type="button"
                onClick={generatePassport}
                disabled={generatingPassport}
                style={{
                  ...primaryButtonStyle(generatingPassport),
                }}
              >
                {generatingPassport ? "Generating..." : "Generate my Skill Passport"}
              </button>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: "20px" }}>
                <span style={{ fontSize: "13px", fontWeight: "600", color: "#7882a4", marginRight: "8px" }}>
                  Public URL:
                </span>
                <span
                  style={{
                    fontSize: "13px",
                    color: "#14325C",
                    fontWeight: "700",
                    wordBreak: "break-all",
                  }}
                >
                  {`${window.location.origin}/passport/${passport.public_slug}`}
                </span>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <h3 style={{ fontSize: "15px", fontWeight: "800", color: "#0e1326", margin: "0 0 12px" }}>
                  Visible Skills
                </h3>
                <p style={{ fontSize: "13px", color: "#7882a4", margin: "0 0 12px" }}>
                  Select which skills appear on your public passport page.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {claims.map((claim) => (
                    <label
                      key={claim.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        padding: "10px 14px",
                        background: "#ffffff",
                        border: "1px solid #e8ecf8",
                        borderRadius: "12px",
                        cursor: "pointer",
                        fontSize: "13px",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={visibleSkillIds.has(String(claim.id))}
                        onChange={() => toggleVisibleSkill(String(claim.id))}
                        style={{ width: "18px", height: "18px", margin: 0 }}
                      />
                      <div>
                        <div style={{ fontWeight: "700", color: "#0e1326" }}>
                          {claim.skill_name}
                        </div>
                        <div style={{ fontSize: "12px", color: "#7882a4" }}>
                          {claim.skill_category || "Uncategorised"} &bull;
                          {claim.display_label || (claim.tier === "verified" ? "VERIFIED" : "Declared")}
                        </div>
                      </div>
                    </label>
                  ))}
                  {claims.length === 0 && (
                    <div style={{ padding: "12px", color: "#7882a4", fontSize: "13px" }}>
                      No skills to display. Claim a skill first.
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleVisibilitySave}
                disabled={savingVisibility}
                style={{
                  ...primaryButtonStyle(savingVisibility),
                }}
              >
                {savingVisibility ? "Saving..." : "Save Visibility"}
              </button>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
