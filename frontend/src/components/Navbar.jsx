import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getCurrentUser, clearSession, saveSession, apiFetch } from "../lib/api";
import Logo from "./Logo";
import {
  LayoutDashboard,
  Briefcase,
  ShieldCheck,
  FileText,
  Bookmark,
  Bell,
  PlusCircle,
  Users,
  FileCheck2,
  TrendingUp,
  LogOut,
  Sparkles,
  Search,
  User,
  Home,
  Menu,
  X,
} from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = (e) => {
    e?.preventDefault();
    clearSession();
    navigate("/login", { replace: true });
  };

  const role = user?.role;
  const isMember = role === "member" || role === "student" || role === "graduate";
  const isPartner = role === "hiring_partner" || role === "employer" || role === "company_admin";
  const isUniversity = role === "university_admin";
  const isAdmin = role === "platform_admin";

  const getRoleBadge = () => {
    if (isUniversity) return { text: "University Verifier", bg: "#EEF1F6", color: "#14325C" };
    if (isPartner) return { text: "Hiring Partner", bg: "#ecfdf5", color: "#059669" };
    if (isAdmin) return { text: "Platform Admin", bg: "#fef3c7", color: "#b45309" };
    return { text: "Member", bg: "#EEF1F6", color: "#14325C" };
  };

  const badge = user ? getRoleBadge() : null;
  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="mc-navbar">
        <div className="mc-nav-container">
          {/* Brand */}
          <div className="mc-nav-brand">
            <Logo height={44} href="/" />
            <span className="mc-brand-tag">Proof-Based Hiring</span>
          </div>

          {/* Desktop Navigation Links */}
          <div className={`mc-nav-links ${mobileMenuOpen ? "mc-mobile-open" : ""}`}>
            {!user ? (
              <>
                <Link to="/" className={`mc-nav-item ${isActive("/") ? "active" : ""}`}>
                  <Home size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Home
                </Link>
                <Link to="/opportunities" className={`mc-nav-item ${isActive("/opportunities") ? "active" : ""}`}>
                  <Briefcase size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Explore Jobs
                </Link>
                <Link to="/login" className={`mc-nav-item ${isActive("/login") ? "active" : ""}`}>
                  Log In
                </Link>
              </>
            ) : isMember ? (
              <>
                <Link to="/dashboard" className={`mc-nav-item ${isActive("/dashboard") ? "active" : ""}`}>
                  <LayoutDashboard size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Dashboard
                </Link>
                <Link to="/opportunities" className={`mc-nav-item ${isActive("/opportunities") ? "active" : ""}`}>
                  <Briefcase size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Matched Jobs
                </Link>
                <Link to="/profile" className={`mc-nav-item ${isActive("/profile") ? "active" : ""}`}>
                  <ShieldCheck size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Verified Skills
                </Link>
                <Link to="/applications" className={`mc-nav-item ${isActive("/applications") ? "active" : ""}`}>
                  <FileText size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Applications
                </Link>
                <Link to="/saved" className={`mc-nav-item ${isActive("/saved") ? "active" : ""}`}>
                  <Bookmark size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Saved
                </Link>
              </>
            ) : isPartner ? (
              <>
                <Link to="/provider" className={`mc-nav-item ${isActive("/provider") ? "active" : ""}`}>
                  <LayoutDashboard size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Overview
                </Link>
                <Link to="/provider/create-opportunity" className={`mc-nav-item ${isActive("/provider/create-opportunity") ? "active" : ""}`}>
                  <PlusCircle size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Post Role
                </Link>
                <Link to="/provider/opportunities" className={`mc-nav-item ${isActive("/provider/opportunities") ? "active" : ""}`}>
                  <Briefcase size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Postings
                </Link>
                <Link to="/provider/applications" className={`mc-nav-item ${isActive("/provider/applications") ? "active" : ""}`}>
                  <Users size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Shortlists
                </Link>
              </>
            ) : isUniversity ? (
              <>
                <Link to="/university" className={`mc-nav-item ${isActive("/university") ? "active" : ""}`}>
                  <FileCheck2 size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Audit Queue
                </Link>
                <Link to="/opportunities" className={`mc-nav-item ${isActive("/opportunities") ? "active" : ""}`}>
                  <TrendingUp size={15} style={{ display: "inline-block", verticalAlign: "-2px", marginRight: "6px" }} />
                  Market Demand
                </Link>
              </>
            ) : (
              <>
                <Link to="/admin" className={`mc-nav-item ${isActive("/admin") ? "active" : ""}`}>
                  Admin Portal
                </Link>
                <Link to="/opportunities" className={`mc-nav-item ${isActive("/opportunities") ? "active" : ""}`}>
                  All Roles
                </Link>
              </>
            )}
          </div>

          {/* Right Actions: Notification Bell + Profile Pill */}
          <div className="mc-nav-actions">
            {/* Notification Bell */}
            {user && (
              <Link
                to="/notifications"
                title="Notifications"
                style={{
                  position: "relative",
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#f1f4fb",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#14325C",
                  textDecoration: "none",
                  transition: "background 150ms ease",
                }}
              >
                <Bell size={18} />
                <span
                  style={{
                    position: "absolute",
                    top: "6px",
                    right: "6px",
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: "#F0AB00",
                    border: "2px solid #ffffff",
                  }}
                />
              </Link>
            )}

            {user ? (
              <div className="mc-user-pill">
                <div className="mc-user-avatar">
                  {user.full_name
                    ? user.full_name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()
                    : "MC"}
                </div>
                <div className="mc-user-info">
                  <span className="mc-user-name">{user.full_name || "User"}</span>
                  <span className="mc-user-role-badge" style={{ background: badge?.bg, color: badge?.color }}>
                    {badge?.text}
                  </span>
                </div>
                <button
                  type="button"
                  className="mc-logout-btn"
                  onClick={handleLogout}
                  title="Log Out"
                  aria-label="Log Out"
                >
                  <LogOut size={13} style={{ display: "inline", verticalAlign: "-2px" }} />
                </button>
              </div>
            ) : (
              <div className="mc-auth-btns">
                <Link to="/signup" className="mc-btn-signup-pill">
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile hamburger toggle */}
            <button
              type="button"
              className="mc-hamburger"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation"
              style={{ color: "#14325C" }}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar (Refined matching the uploaded screenshot) */}
      <div
        className="mc-mobile-bottom-bar"
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#ffffff",
          borderTop: "1px solid #e8ecf8",
          padding: "8px 16px 12px",
          display: "none",
          justifyContent: "space-around",
          alignItems: "center",
          zIndex: 1000,
          boxShadow: "0 -4px 16px rgba(0, 0, 0, 0.04)",
        }}
      >
        <Link
          to={isPartner ? "/provider" : isUniversity ? "/university" : "/dashboard"}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textDecoration: "none",
            gap: "3px",
            color: isActive("/dashboard") || isActive("/provider") || isActive("/university") ? "#14325C" : "#7882a4",
            fontSize: "11px",
            fontWeight: "700",
          }}
        >
          <Home size={20} />
          <span>Home</span>
        </Link>
        <Link
          to="/opportunities"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textDecoration: "none",
            gap: "3px",
            color: isActive("/opportunities") ? "#14325C" : "#7882a4",
            fontSize: "11px",
            fontWeight: "700",
          }}
        >
          <Search size={20} />
          <span>Explore</span>
        </Link>
        <Link
          to="/saved"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textDecoration: "none",
            gap: "3px",
            color: isActive("/saved") ? "#14325C" : "#7882a4",
            fontSize: "11px",
            fontWeight: "700",
          }}
        >
          <Bookmark size={20} />
          <span>Saved</span>
        </Link>
        <Link
          to={isPartner ? "/provider/applications" : "/applications"}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textDecoration: "none",
            gap: "3px",
            color: isActive("/applications") || isActive("/provider/applications") ? "#14325C" : "#7882a4",
            fontSize: "11px",
            fontWeight: "700",
          }}
        >
          <FileText size={20} />
          <span>Apps</span>
        </Link>
        <Link
          to={user ? "/profile" : "/login"}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textDecoration: "none",
            gap: "3px",
            color: isActive("/profile") ? "#14325C" : "#7882a4",
            fontSize: "11px",
            fontWeight: "700",
          }}
        >
          <User size={20} />
          <span>Profile</span>
        </Link>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mc-mobile-bottom-bar {
            display: flex !important;
          }
          body {
            padding-bottom: 64px;
          }
        }
      `}</style>
    </>
  );
}
