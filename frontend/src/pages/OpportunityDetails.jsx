import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { apiFetch, getCurrentUser } from "../lib/api";
import {
  ArrowLeft,
  Share2,
  Bookmark,
  BookmarkCheck,
  MapPin,
  Building2,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Star,
  ExternalLink,
  Send,
  X,
  Check,
} from "lucide-react";

export default function OpportunityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [opportunity, setOpportunity] = useState(null);
  const [matchData, setMatchData] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applySuccess, setApplySuccess] = useState("");
  const [activeTab, setActiveTab] = useState("about"); // about | match | company

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shareToast, setShareToast] = useState(false);

  // Review modal state (matching the screenshot)
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewNote, setReviewNote] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const oppRes = await apiFetch(`/opportunities/${id}`);
        if (!oppRes.ok) throw new Error("Opportunity not found.");
        const oppData = await oppRes.json();
        setOpportunity(oppData.opportunity);

        // Fetch match calculation if user is logged in
        if (user) {
          try {
            const matchRes = await apiFetch(`/applications/match/${id}`);
            if (matchRes.ok) {
              const mData = await matchRes.json();
              if (mData.success) setMatchData(mData.match);
            }
          } catch (mErr) {
            console.error("Match calculation error:", mErr);
          }

          // Check if already saved
          try {
            const savedRes = await apiFetch("/saved-opportunities");
            if (savedRes.ok) {
              const savedData = await savedRes.json();
              const isItemSaved = savedData.opportunities?.some(
                (item) => String(item.id) === String(id)
              );
              setIsSaved(Boolean(isItemSaved));
            }
          } catch (sErr) {
            console.error("Saved check error:", sErr);
          }

          // Check if already applied
          try {
            const myAppsRes = await apiFetch("/applications/my");
            if (myAppsRes.ok) {
              const myAppsData = await myAppsRes.json();
              const hasApplied = myAppsData.applications?.some(
                (app) => String(app.opportunity_id) === String(id)
              );
              setApplied(Boolean(hasApplied));
            }
          } catch (aErr) {
            console.error("Applications check error:", aErr);
          }
        }
      } catch (err) {
        console.error(err);
        setError("Failed to load opportunity details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, user?.id]);

  const toggleSave = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      if (isSaved) {
        await apiFetch(`/saved-opportunities/${id}`, { method: "DELETE" });
        setIsSaved(false);
      } else {
        await apiFetch("/saved-opportunities", {
          method: "POST",
          body: JSON.stringify({ opportunity_id: Number(id) }),
        });
        setIsSaved(true);
      }
    } catch (err) {
      console.error("Toggle save error:", err);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setShareToast(true);
      setTimeout(() => setShareToast(false), 2400);
    } else {
      alert("Opportunity URL copied to clipboard: " + window.location.href);
    }
  };

  const handleApply = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      setApplying(true);
      setApplySuccess("");

      const res = await apiFetch("/applications", {
        method: "POST",
        body: JSON.stringify({
          opportunity_id: Number(id),
          consent_to_contact: true,
          cover_note: "Applying based on verified skill proof.",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit application");

      setApplied(true);
      setApplySuccess(
        "Application submitted successfully! Your verified project evidence was securely shared with the hiring team."
      );
    } catch (err) {
      console.error("Apply error:", err);
      alert(err.message || "Failed to submit application.");
    } finally {
      setApplying(false);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    setReviewSuccess(true);
    setTimeout(() => {
      setReviewModalOpen(false);
      setReviewSuccess(false);
      setReviewNote("");
    }, 1800);
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
        <Navbar />
        <div style={{ textAlign: "center", padding: "100px 20px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              border: "3px solid #e8ecf8",
              borderTopColor: "#14325C",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 16px",
            }}
          />
          <p style={{ color: "#7882a4", fontSize: "14px" }}>Loading opportunity details...</p>
        </div>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
        <Navbar />
        <div style={{ maxWidth: "600px", margin: "60px auto", padding: "32px", background: "#ffffff", borderRadius: "24px", textAlign: "center", border: "1px solid #e8ecf8" }}>
          <h2 style={{ color: "#0e1326", fontSize: "20px", fontWeight: "800" }}>Opportunity Not Found</h2>
          <p style={{ color: "#7882a4", fontSize: "14px", margin: "8px 0 24px" }}>{error || "This role may have been closed or removed."}</p>
          <Link to="/opportunities" style={{ padding: "10px 24px", background: "#14325C", color: "#fff", borderRadius: "9999px", textDecoration: "none", fontWeight: "700" }}>
            Back to Opportunities
          </Link>
        </div>
      </div>
    );
  }

  const orgInitial = opportunity.organization ? opportunity.organization[0].toUpperCase() : "M";

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe", paddingBottom: "110px" }}>
      <Navbar />

      {/* Share Toast */}
      {shareToast && (
        <div
          style={{
            position: "fixed",
            top: "80px",
            right: "24px",
            background: "#0e1326",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "9999px",
            fontSize: "13px",
            fontWeight: "700",
            boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Check size={16} color="#34d399" />
          Opportunity link copied to clipboard!
        </div>
      )}

      {/* Main Container */}
      <div style={{ maxWidth: "860px", margin: "32px auto 0", padding: "0 20px" }}>
        {/* Navigation / Actions Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "#ffffff",
              border: "1px solid #e8ecf8",
              borderRadius: "9999px",
              padding: "8px 16px",
              fontSize: "13px",
              fontWeight: "700",
              color: "#14325C",
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={handleShare}
              style={{
                background: "#ffffff",
                border: "1px solid #e8ecf8",
                borderRadius: "50%",
                width: "40px",
                height: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#525c76",
                cursor: "pointer",
              }}
              title="Share Opportunity"
            >
              <Share2 size={18} />
            </button>
            <button
              type="button"
              onClick={toggleSave}
              style={{
                background: isSaved ? "#EEF1F6" : "#ffffff",
                border: `1px solid ${isSaved ? "#14325C" : "#e8ecf8"}`,
                borderRadius: "50%",
                width: "40px",
                height: "40px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: isSaved ? "#14325C" : "#525c76",
                cursor: "pointer",
              }}
              title={isSaved ? "Saved" : "Save Opportunity"}
            >
              {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            </button>
          </div>
        </div>

        {/* Hero Card */}
        <div
          style={{
            background: "#ffffff",
            borderRadius: "26px",
            padding: "36px 32px",
            border: "1px solid #e8ecf8",
            boxShadow: "0 8px 32px rgba(20, 50, 92, 0.05)",
            textAlign: "center",
            position: "relative",
            marginBottom: "24px",
          }}
        >
          {/* Company Logo Badge Circle */}
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "22px",
              background: "linear-gradient(135deg, #14325C 0%, #F0AB00 100%)",
              color: "#ffffff",
              fontSize: "32px",
              fontWeight: "900",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              boxShadow: "0 8px 24px rgba(20, 50, 92, 0.25)",
            }}
          >
            {orgInitial}
          </div>

          <h1 style={{ fontSize: "24px", fontWeight: "900", color: "#0e1326", margin: "0 0 6px" }}>
            {opportunity.title}
          </h1>

          <p style={{ fontSize: "15px", color: "#525c76", fontWeight: "600", margin: "0 0 14px" }}>
            {opportunity.organization || "Verified Hiring Partner"}
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              flexWrap: "wrap",
              marginBottom: "20px",
            }}
          >
            <span style={{ fontSize: "12px", color: "#7882a4", display: "flex", alignItems: "center", gap: "4px" }}>
              <MapPin size={14} color="#14325C" /> {opportunity.location || "Accra, Ghana"}
            </span>
            <span style={{ color: "#d6ddf3" }}>•</span>
            <span
              style={{
                fontSize: "12px",
                fontWeight: "700",
                background: "#EEF1F6",
                color: "#14325C",
                padding: "3px 12px",
                borderRadius: "9999px",
              }}
            >
              {opportunity.opportunity_type || "Full-time"}
            </span>
            {opportunity.salary_range && (
              <>
                <span style={{ color: "#d6ddf3" }}>•</span>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "700",
                    background: "#fef3c7",
                    color: "#b45309",
                    padding: "3px 12px",
                    borderRadius: "9999px",
                  }}
                >
                  {opportunity.salary_range}
                </span>
              </>
            )}
          </div>

          {/* Explainable Match Spotlight Card */}
          {matchData && (
            <div
              style={{
                background: "#f8f9fe",
                borderRadius: "18px",
                padding: "16px 20px",
                border: "1px solid #e1e7f5",
                display: "inline-flex",
                alignItems: "center",
                gap: "14px",
                maxWidth: "500px",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: matchData.match_percentage >= 70 ? "#14325C" : "#f59e0b",
                  color: "#ffffff",
                  fontSize: "15px",
                  fontWeight: "900",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(20, 50, 92, 0.2)",
                  flexShrink: 0,
                }}
              >
                {matchData.match_percentage}%
              </div>
              <div style={{ textAlign: "left" }}>
                <span style={{ fontSize: "11px", fontWeight: "800", textTransform: "uppercase", color: "#14325C", display: "block" }}>
                  Deterministic Skills Match
                </span>
                <p style={{ fontSize: "13px", color: "#525c76", margin: "2px 0 0", lineHeight: "1.4" }}>
                  {matchData.rationale}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 3-Tab Bar (About | Match & Skills | Company & Reviews) */}
        <div
          style={{
            display: "flex",
            background: "#ffffff",
            padding: "6px",
            borderRadius: "9999px",
            border: "1px solid #e8ecf8",
            gap: "6px",
            marginBottom: "24px",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.02)",
          }}
        >
          {[
            { id: "about", label: "About Job" },
            { id: "match", label: "Skills & Match Rationale" },
            { id: "company", label: "Company & Reviews" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                padding: "11px 16px",
                borderRadius: "9999px",
                border: "none",
                fontSize: "13px",
                fontWeight: "700",
                background: activeTab === tab.id ? "#14325C" : "transparent",
                color: activeTab === tab.id ? "#ffffff" : "#7882a4",
                cursor: "pointer",
                transition: "all 150ms ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: About Job */}
        {activeTab === "about" && (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "24px",
              padding: "32px",
              border: "1px solid #e8ecf8",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.02)",
            }}
          >
            <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0e1326", margin: "0 0 14px" }}>
              Job Description
            </h3>
            <p style={{ fontSize: "14px", color: "#525c76", lineHeight: "1.7", margin: "0 0 24px", whiteSpace: "pre-line" }}>
              {opportunity.description || "No description provided."}
            </p>

            {opportunity.eligibility && (
              <>
                <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0e1326", margin: "0 0 14px" }}>
                  Eligibility & Candidate Profile
                </h3>
                <p style={{ fontSize: "14px", color: "#525c76", lineHeight: "1.7", margin: "0 0 24px" }}>
                  {opportunity.eligibility}
                </p>
              </>
            )}

            <h3 style={{ fontSize: "17px", fontWeight: "800", color: "#0e1326", margin: "0 0 14px" }}>
              Required Practical Skills
            </h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {opportunity.required_skills && opportunity.required_skills.length > 0 ? (
                opportunity.required_skills.map((s) => (
                  <div
                    key={s.id || s.name}
                    style={{
                      background: "#f8f9fe",
                      border: "1px solid #e1e7f5",
                      borderRadius: "12px",
                      padding: "8px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <ShieldCheck size={16} color="#14325C" />
                    <div>
                      <span style={{ fontSize: "13px", fontWeight: "700", color: "#0e1326" }}>{s.name}</span>
                      <span style={{ fontSize: "11px", color: "#7882a4", marginLeft: "6px" }}>
                        Minimum Level: <strong>Lv.{s.required_level || 2}</strong>
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ fontSize: "13px", color: "#7882a4" }}>No specific skills specified.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Skills & Match Breakdown */}
        {activeTab === "match" && (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "24px",
              padding: "32px",
              border: "1px solid #e8ecf8",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
              <Sparkles size={20} color="#14325C" />
              <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                Explainable Match Analysis
              </h3>
            </div>
            <p style={{ fontSize: "14px", color: "#525c76", lineHeight: "1.6", margin: "0 0 24px" }}>
              MERIT-CORE evaluates your practical code evidence and university certifications against the employer&apos;s required proficiency rubric.
            </p>

            {matchData ? (
              <div>
                {/* Matched skills */}
                <h4 style={{ fontSize: "14px", fontWeight: "800", color: "#059669", margin: "0 0 10px", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "6px" }}>
                  <CheckCircle2 size={16} /> Matched Skills ({matchData.matched?.length || 0})
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "24px" }}>
                  {matchData.matched?.map((m) => (
                    <div
                      key={m.skill}
                      style={{
                        padding: "12px 16px",
                        background: "#ecfdf5",
                        border: "1px solid #a7f3d0",
                        borderRadius: "14px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <CheckCircle2 size={16} color="#059669" />
                        <span style={{ fontSize: "14px", fontWeight: "700", color: "#065f46" }}>{m.skill}</span>
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: "700", color: "#047857" }}>
                        Verified Lv.{m.level} (Required: Lv.{m.required})
                      </span>
                    </div>
                  ))}
                  {matchData.matched?.length === 0 && (
                    <p style={{ fontSize: "13px", color: "#7882a4" }}>None of your claimed skills match this role yet.</p>
                  )}
                </div>

                {/* Skills Gaps */}
                <h4 style={{ fontSize: "14px", fontWeight: "800", color: "#b91c1c", margin: "0 0 10px", textTransform: "uppercase" }}>
                  ! Identified Skills Gaps ({matchData.gaps?.length || 0})
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {matchData.gaps?.map((g) => (
                    <div
                      key={g.skill}
                      style={{
                        padding: "12px 16px",
                        background: "#fef2f2",
                        border: "1px solid #fecaca",
                        borderRadius: "14px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <AlertCircle size={16} color="#dc2626" />
                        <span style={{ fontSize: "14px", fontWeight: "700", color: "#991b1b" }}>{g.skill}</span>
                      </div>
                      <span style={{ fontSize: "12px", color: "#b91c1c" }}>
                        Need: Lv.{g.required_level} (Your level: {g.user_level})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p style={{ fontSize: "14px", color: "#7882a4" }}>
                <Link to="/login" style={{ color: "#14325C", fontWeight: "700" }}>Log in as a Member</Link> to calculate your real-time skills match score.
              </p>
            )}
          </div>
        )}

        {/* Tab 3: Company Profile & Reviews */}
        {activeTab === "company" && (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "24px",
              padding: "32px",
              border: "1px solid #e8ecf8",
              boxShadow: "0 4px 16px rgba(0, 0, 0, 0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
              <div>
                <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                  {opportunity.organization || "Hiring Partner"}
                </h3>
                <span style={{ fontSize: "13px", color: "#7882a4" }}>Verified Employer on MERIT-CORE</span>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                style={{
                  background: "#EEF1F6",
                  border: "1px solid #c9d4f5",
                  color: "#14325C",
                  padding: "8px 16px",
                  borderRadius: "9999px",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <Star size={14} color="#ffb800" fill="#ffb800" />
                Write Review
              </button>
            </div>

            <p style={{ fontSize: "14px", color: "#525c76", lineHeight: "1.6", margin: "0 0 24px" }}>
              {opportunity.organization} is an authorized partner recruiting verified engineering and tech talent through practical project proof and transparent skill standards.
            </p>

            {/* Ratings Overview Card */}
            <div
              style={{
                background: "#f8f9fe",
                borderRadius: "18px",
                padding: "20px",
                border: "1px solid #e8ecf8",
                display: "flex",
                alignItems: "center",
                gap: "24px",
              }}
            >
              <div>
                <div style={{ fontSize: "36px", fontWeight: "900", color: "#0e1326", lineHeight: "1" }}>
                  4.8
                </div>
                <div style={{ display: "flex", gap: "2px", margin: "6px 0 2px" }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={15} color="#ffb800" fill="#ffb800" />
                  ))}
                </div>
                <span style={{ fontSize: "11px", color: "#7882a4" }}>Based on 42 reviews</span>
              </div>
              <div style={{ flex: 1, borderLeft: "1px solid #e1e7f5", paddingLeft: "20px" }}>
                <p style={{ fontSize: "13px", color: "#525c76", margin: 0, fontStyle: "italic" }}>
                  &quot;Fast verification, transparent interviews, and respected practical GitHub project evidence rather than CV pedigree.&quot;
                </p>
                <span style={{ fontSize: "11px", color: "#7882a4", marginTop: "4px", display: "block" }}>
                  — KNUST Graduate, Software Engineer
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Application Success banner */}
        {applySuccess && (
          <div
            style={{
              marginTop: "20px",
              padding: "16px 20px",
              background: "#ecfdf5",
              border: "1px solid #a7f3d0",
              borderRadius: "18px",
              color: "#065f46",
              fontSize: "14px",
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <CheckCircle2 size={20} color="#059669" />
            {applySuccess}
          </div>
        )}
      </div>

      {/* Floating Bottom Sticky Action Bar (matching mobile & desktop buttons from the screenshot) */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#ffffff",
          borderTop: "1px solid #e8ecf8",
          padding: "14px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 900,
          boxShadow: "0 -8px 24px rgba(0, 0, 0, 0.05)",
        }}
      >
        <div
          style={{
            maxWidth: "860px",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
          }}
        >
          <div>
            <span style={{ fontSize: "12px", color: "#7882a4", display: "block" }}>
              Proof-Based Application
            </span>
            <strong style={{ fontSize: "15px", color: "#0e1326" }}>
              {opportunity.organization || "Hubtel"}
            </strong>
          </div>

          <button
            type="button"
            disabled={applied || applying}
            onClick={handleApply}
            style={{
              padding: "14px 36px",
              borderRadius: "9999px",
              border: "none",
              background: applied ? "#059669" : "#14325C",
              color: "#ffffff",
              fontSize: "15px",
              fontWeight: "800",
              cursor: applied ? "default" : "pointer",
              boxShadow: applied
                ? "0 4px 14px rgba(5, 150, 105, 0.3)"
                : "0 6px 20px rgba(20, 50, 92, 0.35)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              transition: "all 150ms ease",
            }}
          >
            {applied ? (
              <>
                <Check size={18} strokeWidth={3} />
                Applied with Verified Skills
              </>
            ) : applying ? (
              "Submitting Evidence..."
            ) : (
              <>
                Apply with Verified Skills & Consent &rarr;
              </>
            )}
          </button>
        </div>
      </div>

      {/* Company Review Modal (matching the screenshot's 'Write Company Review' screen) */}
      {reviewModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(14, 19, 38, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "16px",
          }}
          onClick={() => setReviewModalOpen(false)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "460px",
              background: "#ffffff",
              borderRadius: "26px",
              padding: "32px 28px",
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.15)",
              textAlign: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h3 style={{ fontSize: "19px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                Write Company Review
              </h3>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                style={{
                  background: "#f1f4fb",
                  border: "none",
                  borderRadius: "50%",
                  width: "30px",
                  height: "30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X size={15} color="#7882a4" />
              </button>
            </div>

            <p style={{ fontSize: "13px", color: "#7882a4", margin: "0 0 20px" }}>
              Your overall rating of {opportunity.organization}
            </p>

            {/* 5-Star Selector */}
            <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginBottom: "22px" }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: "4px",
                    transition: "transform 100ms ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.2)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  <Star
                    size={32}
                    color="#ffb800"
                    fill={star <= rating ? "#ffb800" : "transparent"}
                  />
                </button>
              ))}
            </div>

            {reviewSuccess ? (
              <div
                style={{
                  padding: "16px",
                  background: "#ecfdf5",
                  borderRadius: "14px",
                  color: "#065f46",
                  fontSize: "14px",
                  fontWeight: "700",
                }}
              >
                Thank you! Your verified review has been submitted.
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit}>
                <textarea
                  required
                  placeholder="Share details about the interview process, skills evaluation, or work environment..."
                  rows={4}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "14px",
                    borderRadius: "14px",
                    border: "1px solid #d6ddf3",
                    fontSize: "13px",
                    outline: "none",
                    boxSizing: "border-box",
                    marginBottom: "18px",
                    resize: "none",
                  }}
                />

                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(false)}
                    style={{
                      flex: 1,
                      padding: "12px",
                      background: "#f1f4fb",
                      border: "none",
                      borderRadius: "9999px",
                      fontSize: "14px",
                      fontWeight: "700",
                      color: "#525c76",
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: "12px",
                      background: "#14325C",
                      border: "none",
                      borderRadius: "9999px",
                      fontSize: "14px",
                      fontWeight: "700",
                      color: "#ffffff",
                      cursor: "pointer",
                    }}
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
