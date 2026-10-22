import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch, getCurrentUser } from "../lib/api";
import Navbar from "../components/Navbar";
import {
  Bookmark,
  BookmarkCheck,
  MapPin,
  Briefcase,
  ArrowRight,
  Trash2,
  ExternalLink,
  Sparkles,
} from "lucide-react";

export default function Saved() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [savedOpportunities, setSavedOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removeModalItem, setRemoveModalItem] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const loadSaved = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await apiFetch("/saved-opportunities");
      if (!res.ok) throw new Error("Failed to load saved roles");
      const data = await res.json();
      setSavedOpportunities(Array.isArray(data.opportunities) ? data.opportunities : []);
    } catch (err) {
      console.error(err);
      setError("Unable to load saved roles. Make sure you are logged in.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const confirmRemove = async () => {
    if (!removeModalItem) return;
    const oppId = removeModalItem.id;
    try {
      setRemovingId(oppId);
      const res = await apiFetch(`/saved-opportunities/${oppId}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        setSavedOpportunities((prev) => prev.filter((opp) => opp.id !== oppId));
      }
    } catch (err) {
      console.error("Remove bookmark error:", err);
    } finally {
      setRemovingId(null);
      setRemoveModalItem(null);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe", paddingBottom: "80px" }}>
      <Navbar />

      <main style={{ maxWidth: "860px", margin: "32px auto 0", padding: "0 20px" }}>
        {/* Header */}
        <div style={{ marginBottom: "24px" }}>
          <h1 style={{ fontSize: "24px", fontWeight: "900", color: "#0e1326", margin: "0 0 4px" }}>
            Saved Career Roles
          </h1>
          <p style={{ fontSize: "14px", color: "#7882a4", margin: 0 }}>
            Opportunities you&apos;ve bookmarked for skill-verification and consent application.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                border: "3px solid #e8ecf8",
                borderTopColor: "#14325C",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 12px",
              }}
            />
            <p style={{ color: "#7882a4", fontSize: "13px" }}>Loading bookmarks...</p>
          </div>
        ) : error ? (
          <div
            style={{
              background: "#ffffff",
              padding: "24px",
              borderRadius: "20px",
              border: "1px solid #fecaca",
              color: "#b91c1c",
              textAlign: "center",
            }}
          >
            <p>{error}</p>
            <button
              onClick={loadSaved}
              style={{
                marginTop: "10px",
                padding: "8px 18px",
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
        ) : savedOpportunities.length === 0 ? (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "24px",
              padding: "54px 20px",
              textAlign: "center",
              border: "1px solid #e8ecf8",
            }}
          >
            <Bookmark size={40} color="#c9d4f5" style={{ margin: "0 auto 12px" }} />
            <h3 style={{ fontSize: "18px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px" }}>
              No Saved Opportunities Yet
            </h3>
            <p style={{ fontSize: "14px", color: "#7882a4", margin: "0 0 20px" }}>
              Explore career jobs matching your verified skills and bookmark them for quick access.
            </p>
            <Link
              to="/opportunities"
              style={{
                padding: "12px 28px",
                background: "#14325C",
                color: "#ffffff",
                borderRadius: "9999px",
                textDecoration: "none",
                fontWeight: "700",
                fontSize: "14px",
                boxShadow: "0 4px 14px rgba(20, 50, 92, 0.3)",
              }}
            >
              Explore Opportunities &rarr;
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {savedOpportunities.map((opp) => {
              const orgInitial = opp.organization ? opp.organization[0].toUpperCase() : "M";

              return (
                <div
                  key={opp.id}
                  style={{
                    background: "#ffffff",
                    borderRadius: "22px",
                    padding: "22px 24px",
                    border: "1px solid #e8ecf8",
                    boxShadow: "0 4px 16px rgba(20, 50, 92, 0.04)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    {/* Logo Circle */}
                    <div
                      style={{
                        width: "50px",
                        height: "50px",
                        borderRadius: "16px",
                        background: "linear-gradient(135deg, #14325C 0%, #F0AB00 100%)",
                        color: "#ffffff",
                        fontSize: "22px",
                        fontWeight: "900",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 4px 12px rgba(20, 50, 92, 0.2)",
                        flexShrink: 0,
                      }}
                    >
                      {orgInitial}
                    </div>

                    <div>
                      <h3
                        style={{
                          fontSize: "16px",
                          fontWeight: "800",
                          color: "#0e1326",
                          margin: "0 0 4px",
                        }}
                      >
                        {opp.title}
                      </h3>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "13px", fontWeight: "600", color: "#525c76" }}>
                          {opp.organization}
                        </span>
                        <span style={{ color: "#d6ddf3" }}>•</span>
                        <span style={{ fontSize: "12px", color: "#7882a4", display: "flex", alignItems: "center", gap: "3px" }}>
                          <MapPin size={12} /> {opp.location || "Accra, Ghana"}
                        </span>
                        <span style={{ color: "#d6ddf3" }}>•</span>
                        <span
                          style={{
                            fontSize: "11px",
                            fontWeight: "700",
                            background: "#EEF1F6",
                            color: "#14325C",
                            padding: "2px 8px",
                            borderRadius: "9999px",
                          }}
                        >
                          {opp.opportunity_type || "Full-time"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions: View details + Remove bookmark button */}
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <button
                      type="button"
                      onClick={() => navigate(`/opportunities/${opp.id}`)}
                      style={{
                        padding: "10px 20px",
                        background: "#14325C",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "9999px",
                        fontSize: "13px",
                        fontWeight: "700",
                        cursor: "pointer",
                        boxShadow: "0 4px 12px rgba(20, 50, 92, 0.25)",
                      }}
                    >
                      View &amp; Apply &rarr;
                    </button>

                    <button
                      type="button"
                      onClick={() => setRemoveModalItem(opp)}
                      style={{
                        width: "38px",
                        height: "38px",
                        borderRadius: "50%",
                        border: "1px solid #e8ecf8",
                        background: "#f8f9fe",
                        color: "#14325C",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                      }}
                      title="Remove Bookmark"
                    >
                      <BookmarkCheck size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Remove Bookmark Modal (Sheet style matching the uploaded screenshot) */}
      {removeModalItem && (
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
          onClick={() => setRemoveModalItem(null)}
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
              Are you sure you want to remove &quot;{removeModalItem.title}&quot; from your saved opportunities?
            </p>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setRemoveModalItem(null)}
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
                onClick={confirmRemove}
                disabled={Boolean(removingId)}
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
                {removingId ? "Removing..." : "Yes, Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
