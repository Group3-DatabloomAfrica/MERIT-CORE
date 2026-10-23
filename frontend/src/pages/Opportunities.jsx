import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch, getCurrentUser } from "../lib/api";
import Navbar from "../components/Navbar";
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  BookmarkCheck,
  Building2,
  SlidersHorizontal,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  DollarSign,
  ChevronDown,
} from "lucide-react";

export default function Opportunities() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [opportunities, setOpportunities] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [savedIds, setSavedIds] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [removeBookmarkModal, setRemoveBookmarkModal] = useState(null);

  const categories = [
    "All",
    "Software Engineering",
    "Fintech & Payments",
    "Data & AI",
    "Healthcare Tech",
    "DevOps & Cloud",
    "Product & Design",
  ];

  const types = ["All", "Full-time", "Internship", "Remote", "Contract"];

  const loadOpportunities = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await apiFetch("/opportunities");
      if (!response.ok) throw new Error("Failed to fetch opportunities");
      const data = await response.json();
      setOpportunities(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading opportunities:", err);
      setError("Unable to load opportunities. Please make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const loadSavedOpportunities = async () => {
    if (!user) return;
    try {
      const response = await apiFetch("/saved-opportunities");
      if (response.ok) {
        const data = await response.json();
        if (data.success && Array.isArray(data.opportunities)) {
          setSavedIds(data.opportunities.map((opp) => opp.id));
        }
      }
    } catch (err) {
      console.error("Error loading saved opportunities:", err);
    }
  };

  useEffect(() => {
    loadOpportunities();
    loadSavedOpportunities();
  }, [user?.id]);

  const handleBookmarkClick = (opp, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    const isSaved = savedIds.includes(opp.id);
    if (isSaved) {
      setRemoveBookmarkModal(opp);
    } else {
      executeSave(opp.id);
    }
  };

  const executeSave = async (oppId) => {
    try {
      setSavingId(oppId);
      const res = await apiFetch("/saved-opportunities", {
        method: "POST",
        body: JSON.stringify({ opportunity_id: oppId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSavedIds((prev) => [...prev, oppId]);
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSavingId(null);
    }
  };

  const confirmRemoveBookmark = async () => {
    if (!removeBookmarkModal) return;
    const oppId = removeBookmarkModal.id;
    try {
      setSavingId(oppId);
      const res = await apiFetch(`/saved-opportunities/${oppId}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        setSavedIds((prev) => prev.filter((id) => id !== oppId));
      }
    } catch (err) {
      console.error("Remove bookmark error:", err);
    } finally {
      setSavingId(null);
      setRemoveBookmarkModal(null);
    }
  };

  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((opp) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        opp.title?.toLowerCase().includes(q) ||
        opp.organization?.toLowerCase().includes(q) ||
        opp.location?.toLowerCase().includes(q) ||
        opp.description?.toLowerCase().includes(q) ||
        opp.required_skills?.some((s) => s.name?.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === "All" ||
        (opp.category && opp.category.toLowerCase().includes(selectedCategory.toLowerCase())) ||
        (selectedCategory === "Fintech & Payments" &&
          (opp.organization?.toLowerCase().includes("paystack") ||
            opp.organization?.toLowerCase().includes("hubtel") ||
            opp.organization?.toLowerCase().includes("zeepay"))) ||
        (selectedCategory === "Software Engineering" &&
          (opp.title?.toLowerCase().includes("software") ||
            opp.title?.toLowerCase().includes("developer") ||
            opp.title?.toLowerCase().includes("frontend") ||
            opp.title?.toLowerCase().includes("backend"))) ||
        (selectedCategory === "Data & AI" &&
          (opp.title?.toLowerCase().includes("data") || opp.title?.toLowerCase().includes("ai"))) ||
        (selectedCategory === "Healthcare Tech" && opp.organization?.toLowerCase().includes("pharma"));

      const matchesType =
        selectedType === "All" ||
        opp.opportunity_type?.toLowerCase() === selectedType.toLowerCase() ||
        (selectedType === "Remote" && opp.location?.toLowerCase().includes("remote"));

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [opportunities, search, selectedCategory, selectedType]);

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe", paddingBottom: "70px" }}>
      <Navbar />

      {/* Blue Top Hero Banner (matching the mobile search screen in the screenshot) */}
      <div
        style={{
          background: "linear-gradient(135deg, #14325C 0%, #14325C 100%)",
          color: "#ffffff",
          padding: "32px 24px 44px",
          boxShadow: "0 10px 24px rgba(20, 50, 92, 0.15)",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Top location bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", opacity: 0.9 }}>
              <MapPin size={15} />
              <span>Location:</span>
              <strong style={{ display: "inline-flex", alignItems: "center", gap: "2px" }}>
                Accra, Ghana <ChevronDown size={14} />
              </strong>
            </div>
            <div
              style={{
                fontSize: "12px",
                background: "rgba(255, 255, 255, 0.15)",
                padding: "4px 10px",
                borderRadius: "9999px",
                fontWeight: "600",
              }}
            >
              Verified Skills Engine
            </div>
          </div>

          <h1 style={{ fontSize: "28px", fontWeight: "900", margin: "0 0 8px", letterSpacing: "-0.5px" }}>
            Find Your Career Job by Verified Skills
          </h1>
          <p style={{ fontSize: "14px", color: "rgba(255, 255, 255, 0.85)", margin: "0 0 24px", maxWidth: "600px" }}>
            Employers post required skills with proficiency levels (1–4). Match based on your proven code, not CVs.
          </p>

          {/* Search Pill Input Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "#ffffff",
              borderRadius: "9999px",
              padding: "6px 8px 6px 18px",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
              gap: "10px",
            }}
          >
            <Search size={20} color="#7882a4" />
            <input
              type="text"
              placeholder="Search by role, company, or required skill (e.g. React, Node.js, SQL)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontSize: "15px",
                color: "#0e1326",
                background: "transparent",
              }}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{
                  background: "#f1f4fb",
                  border: "none",
                  borderRadius: "50%",
                  width: "28px",
                  height: "28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#7882a4",
                }}
              >
                <X size={15} />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const q = prompt("Filter by maximum salary or minimum skill level (1-4):");
                if (q) setSearch(q);
              }}
              style={{
                background: "#F0AB00",
                color: "#0e1326",
                border: "none",
                borderRadius: "9999px",
                padding: "10px 16px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontWeight: "700",
                fontSize: "13px",
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(255, 184, 0, 0.4)",
              }}
            >
              <SlidersHorizontal size={15} />
              <span>Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div style={{ maxWidth: "1200px", margin: "-20px auto 0", padding: "0 20px" }}>
        {/* Category Pill Scroll (matching the screen from the screenshot) */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            overflowX: "auto",
            padding: "8px 0 16px",
            scrollbarWidth: "none",
          }}
        >
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: "8px 18px",
                borderRadius: "9999px",
                border: "1px solid",
                borderColor: selectedCategory === cat ? "#14325C" : "#e8ecf8",
                background: selectedCategory === cat ? "#14325C" : "#ffffff",
                color: selectedCategory === cat ? "#ffffff" : "#525c76",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
                whiteSpace: "nowrap",
                boxShadow:
                  selectedCategory === cat
                    ? "0 4px 12px rgba(20, 50, 92, 0.25)"
                    : "0 2px 6px rgba(0, 0, 0, 0.02)",
                transition: "all 120ms ease",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Suggested Jobs Section Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            margin: "24px 0 16px",
          }}
        >
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
              Suggested Career Roles
            </h2>
            <p style={{ fontSize: "13px", color: "#7882a4", margin: "2px 0 0" }}>
              Ranked with transparent skill-match scores for verified candidates
            </p>
          </div>
          <span style={{ fontSize: "13px", fontWeight: "700", color: "#14325C" }}>
            {filteredOpportunities.length} Available Roles
          </span>
        </div>

        {/* Job Cards Grid */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                border: "3px solid #e8ecf8",
                borderTopColor: "#14325C",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 16px",
              }}
            />
            <p style={{ color: "#7882a4", fontSize: "14px" }}>Fetching verified career opportunities...</p>
          </div>
        ) : error ? (
          <div
            style={{
              padding: "24px",
              background: "#ffffff",
              borderRadius: "20px",
              textAlign: "center",
              border: "1px solid #fecaca",
            }}
          >
            <p style={{ color: "#b91c1c", fontWeight: "700" }}>{error}</p>
            <button
              onClick={loadOpportunities}
              style={{
                marginTop: "12px",
                padding: "8px 20px",
                background: "#14325C",
                color: "#fff",
                border: "none",
                borderRadius: "9999px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Retry
            </button>
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "24px",
              padding: "48px 24px",
              textAlign: "center",
              border: "1px solid #e8ecf8",
            }}
          >
            <Briefcase size={36} color="#7882a4" style={{ margin: "0 auto 12px" }} />
            <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326" }}>No opportunities match your filter</h3>
            <p style={{ color: "#7882a4", fontSize: "14px", margin: "4px 0 16px" }}>
              Try clearing your search query or selecting a different category.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
                setSelectedType("All");
              }}
              style={{
                padding: "10px 24px",
                background: "#14325C",
                color: "#ffffff",
                border: "none",
                borderRadius: "9999px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
              gap: "20px",
            }}
          >
            {filteredOpportunities.map((opp) => {
              const isSaved = savedIds.includes(opp.id);
              const orgInitial = opp.organization ? opp.organization[0].toUpperCase() : "M";

              return (
                <div
                  key={opp.id}
                  onClick={() => navigate(`/opportunities/${opp.id}`)}
                  style={{
                    background: "#ffffff",
                    borderRadius: "22px",
                    padding: "24px",
                    border: "1px solid #e8ecf8",
                    boxShadow: "0 4px 16px rgba(20, 50, 92, 0.04)",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    transition: "transform 150ms ease, box-shadow 150ms ease, border-color 150ms ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.boxShadow = "0 12px 28px rgba(20, 50, 92, 0.1)";
                    e.currentTarget.style.borderColor = "#c9d4f5";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 16px rgba(20, 50, 92, 0.04)";
                    e.currentTarget.style.borderColor = "#e8ecf8";
                  }}
                >
                  <div>
                    {/* Top row: Company logo circle + Org name + Bookmark button */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        marginBottom: "16px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div
                          style={{
                            width: "46px",
                            height: "46px",
                            borderRadius: "14px",
                            background: "linear-gradient(135deg, #14325C 0%, #F0AB00 100%)",
                            color: "#ffffff",
                            fontSize: "20px",
                            fontWeight: "900",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 4px 12px rgba(20, 50, 92, 0.2)",
                          }}
                        >
                          {orgInitial}
                        </div>
                        <div>
                          <h4 style={{ fontSize: "14px", fontWeight: "700", color: "#525c76", margin: 0 }}>
                            {opp.organization || "Hiring Partner"}
                          </h4>
                          <span style={{ fontSize: "12px", color: "#7882a4", display: "flex", alignItems: "center", gap: "3px" }}>
                            <MapPin size={12} /> {opp.location || "Accra, Ghana"}
                          </span>
                        </div>
                      </div>

                      {/* Bookmark Button */}
                      <button
                        type="button"
                        onClick={(e) => handleBookmarkClick(opp, e)}
                        style={{
                          background: isSaved ? "#EEF1F6" : "#f8f9fe",
                          border: `1px solid ${isSaved ? "#14325C" : "#e8ecf8"}`,
                          borderRadius: "50%",
                          width: "36px",
                          height: "36px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                          color: isSaved ? "#14325C" : "#7882a4",
                          transition: "all 120ms ease",
                        }}
                        title={isSaved ? "Saved" : "Save opportunity"}
                      >
                        {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                      </button>
                    </div>

                    {/* Job Title */}
                    <h3
                      style={{
                        fontSize: "17px",
                        fontWeight: "800",
                        color: "#0e1326",
                        margin: "0 0 10px",
                        lineHeight: "1.3",
                      }}
                    >
                      {opp.title}
                    </h3>

                    {/* Tags row: Type, Location, Salary */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "16px" }}>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: "700",
                          padding: "4px 10px",
                          borderRadius: "9999px",
                          background: "#EEF1F6",
                          color: "#14325C",
                        }}
                      >
                        {opp.opportunity_type || "Full-time"}
                      </span>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: "700",
                          padding: "4px 10px",
                          borderRadius: "9999px",
                          background: "#ecfdf5",
                          color: "#059669",
                        }}
                      >
                        Verified Skills Required
                      </span>
                      {opp.salary_range && (
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: "700",
                            padding: "4px 10px",
                            borderRadius: "9999px",
                            background: "#fef3c7",
                            color: "#b45309",
                          }}
                        >
                          {opp.salary_range}
                        </span>
                      )}
                    </div>

                    {/* Required Skills list */}
                    {opp.required_skills && opp.required_skills.length > 0 && (
                      <div style={{ marginBottom: "16px" }}>
                        <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#7882a4", display: "block", marginBottom: "6px" }}>
                          Required Skills & Levels:
                        </span>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                          {opp.required_skills.slice(0, 4).map((s) => (
                            <span
                              key={s.id || s.name}
                              style={{
                                fontSize: "11px",
                                fontWeight: "600",
                                padding: "2px 8px",
                                borderRadius: "6px",
                                background: "#f1f4fb",
                                color: "#0e1326",
                                border: "1px solid #e1e7f5",
                              }}
                            >
                              {s.name} <strong style={{ color: "#14325C" }}>Lv.{s.required_level || 2}</strong>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Match Score Pill + View Details Action */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingTop: "14px",
                      borderTop: "1px solid #f1f4fb",
                      marginTop: "12px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <span
                        style={{
                          background: "#fffbeb",
                          color: "#b45309",
                          border: "1px solid #fde68a",
                          padding: "4px 10px",
                          borderRadius: "9999px",
                          fontSize: "12px",
                          fontWeight: "800",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Sparkles size={12} color="#F0AB00" />
                        Explainable Match
                      </span>
                    </div>

                    <span
                      style={{
                        color: "#14325C",
                        fontSize: "13px",
                        fontWeight: "800",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      View Role <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Remove from Bookmark Modal (Sheet style matching the uploaded screenshot) */}
      {removeBookmarkModal && (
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
          onClick={() => setRemoveBookmarkModal(null)}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "420px",
              background: "#ffffff",
              borderRadius: "24px",
              padding: "28px 24px",
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.15)",
              textAlign: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: "19px", fontWeight: "800", color: "#0e1326", margin: "0 0 8px" }}>
              Remove from Bookmark?
            </h3>
            <p style={{ fontSize: "14px", color: "#7882a4", margin: "0 0 20px" }}>
              Are you sure you want to remove &quot;{removeBookmarkModal.title}&quot; from your saved opportunities?
            </p>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setRemoveBookmarkModal(null)}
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
                type="button"
                onClick={confirmRemoveBookmark}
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
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
