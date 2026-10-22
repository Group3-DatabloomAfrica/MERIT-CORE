import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  Bell,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  FileCheck,
  Clock,
  ArrowRight,
  Check,
  Trash2,
  ArrowLeft,
} from "lucide-react";

export default function Notifications() {
  const navigate = useNavigate();

  const [filter, setFilter] = useState("all"); // all | unread | verifications | matches
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "match",
      title: "Hubtel Ghana Matched Your Verified React Skill",
      message:
        "Your certified Level 3 React & Node.js skills match 92% of Hubtel's Junior Full-Stack Engineer requirements.",
      time: "10m ago",
      section: "TODAY",
      unread: true,
      opportunityId: 1,
    },
    {
      id: 2,
      type: "verification",
      title: "KNUST Faculty Verification Certified",
      message:
        "Prof. Kwame Osei-Tutu has audited your 'ghana-fintech-ledger' repository and certified your PostgreSQL skills at Level 2.",
      time: "2h ago",
      section: "TODAY",
      unread: true,
      opportunityId: null,
    },
    {
      id: 3,
      type: "match",
      title: "New Role Added by Zeepay Ghana",
      message:
        "Mobile Application Developer (Flutter & Dart) role is open with 1-click proof shortlisting.",
      time: "5h ago",
      section: "TODAY",
      unread: false,
      opportunityId: 2,
    },
    {
      id: 4,
      type: "application",
      title: "Application Successfully Received",
      message:
        "mPharma Engineering has received your verified skills portfolio and project evidence for Junior Data Analyst.",
      time: "Yesterday",
      section: "YESTERDAY",
      unread: false,
      opportunityId: 3,
    },
    {
      id: 5,
      type: "verification",
      title: "Skills Profile 100% Complete",
      message:
        "You have connected coursework proof for 3 skills. Your profile is now visible to top Ghanaian tech employers.",
      time: "2 days ago",
      section: "YESTERDAY",
      unread: false,
      opportunityId: null,
    },
  ]);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const markSingleAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return n.unread;
    if (filter === "verifications") return n.type === "verification";
    if (filter === "matches") return n.type === "match";
    return true;
  });

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe", paddingBottom: "80px" }}>
      <Navbar />

      <main style={{ maxWidth: "760px", margin: "32px auto 0", padding: "0 20px" }}>
        {/* Header (matching the Notifications screen from the uploaded image) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={() => navigate(-1)}
              style={{
                background: "#ffffff",
                border: "1px solid #e8ecf8",
                borderRadius: "50%",
                width: "36px",
                height: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#14325C",
              }}
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 style={{ fontSize: "22px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                Notifications
              </h1>
              <p style={{ fontSize: "13px", color: "#7882a4", margin: "2px 0 0" }}>
                {unreadCount > 0 ? `${unreadCount} unread notification(s)` : "All notifications read"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            style={{
              background: "none",
              border: "none",
              color: unreadCount > 0 ? "#14325C" : "#7882a4",
              fontSize: "13px",
              fontWeight: "700",
              cursor: unreadCount > 0 ? "pointer" : "default",
              padding: "6px 12px",
              borderRadius: "9999px",
            }}
          >
            Mark all as read
          </button>
        </div>

        {/* Filter Pills */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "24px",
            overflowX: "auto",
            paddingBottom: "4px",
          }}
        >
          {[
            { id: "all", label: "All" },
            { id: "unread", label: `Unread (${unreadCount})` },
            { id: "matches", label: "Matched Roles" },
            { id: "verifications", label: "Skill Verifications" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              style={{
                padding: "8px 16px",
                borderRadius: "9999px",
                border: "1px solid",
                borderColor: filter === tab.id ? "#14325C" : "#e8ecf8",
                background: filter === tab.id ? "#14325C" : "#ffffff",
                color: filter === tab.id ? "#ffffff" : "#525c76",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 120ms ease",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notification List Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {filtered.length === 0 ? (
            <div
              style={{
                background: "#ffffff",
                borderRadius: "20px",
                padding: "48px 20px",
                textAlign: "center",
                border: "1px solid #e8ecf8",
              }}
            >
              <Bell size={36} color="#c9d4f5" style={{ margin: "0 auto 12px" }} />
              <h3 style={{ fontSize: "16px", fontWeight: "700", color: "#0e1326" }}>No notifications</h3>
              <p style={{ color: "#7882a4", fontSize: "13px" }}>You are all caught up!</p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  markSingleAsRead(item.id);
                  if (item.opportunityId) {
                    navigate(`/opportunities/${item.opportunityId}`);
                  }
                }}
                style={{
                  background: item.unread ? "#f8faff" : "#ffffff",
                  borderRadius: "20px",
                  padding: "18px 20px",
                  border: "1px solid",
                  borderColor: item.unread ? "#c9d4f5" : "#e8ecf8",
                  boxShadow: item.unread
                    ? "0 4px 16px rgba(20, 50, 92, 0.06)"
                    : "0 2px 6px rgba(0, 0, 0, 0.02)",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "14px",
                  cursor: "pointer",
                  transition: "transform 120ms ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
              >
                {/* Icon Circle */}
                <div
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "50%",
                    background: item.type === "verification" ? "#ecfdf5" : "#EEF1F6",
                    color: item.type === "verification" ? "#059669" : "#14325C",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {item.type === "verification" ? (
                    <ShieldCheck size={20} />
                  ) : item.type === "match" ? (
                    <Briefcase size={20} />
                  ) : (
                    <CheckCircle2 size={20} />
                  )}
                </div>

                {/* Content */}
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: "4px",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "15px",
                        fontWeight: item.unread ? "800" : "700",
                        color: "#0e1326",
                        margin: 0,
                      }}
                    >
                      {item.title}
                    </h3>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "11px", color: "#7882a4" }}>{item.time}</span>
                      {item.unread && (
                        <span
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            background: "#ffb800",
                          }}
                        />
                      )}
                    </div>
                  </div>

                  <p
                    style={{
                      fontSize: "13px",
                      color: "#525c76",
                      margin: "0 0 10px",
                      lineHeight: "1.5",
                    }}
                  >
                    {item.message}
                  </p>

                  {item.opportunityId && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "12px",
                        fontWeight: "700",
                        color: "#14325C",
                      }}
                    >
                      View Role Details &rarr;
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
