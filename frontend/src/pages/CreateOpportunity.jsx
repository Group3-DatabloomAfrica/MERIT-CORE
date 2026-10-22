import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { apiFetch, getCurrentUser } from "../lib/api";

export default function CreateOpportunity() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const [catalog, setCatalog] = useState([]);

  // Form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [opportunityType, setOpportunityType] = useState("Full-time Career Role");
  const [location, setLocation] = useState("Accra, Ghana");
  const [applicationUrl, setApplicationUrl] = useState("");
  const [deadline, setDeadline] = useState("");

  // Structured skill requirements
  const [selectedSkills, setSelectedSkills] = useState([
    { skill_id: "", required_level: 3, is_mandatory: true }
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const res = await apiFetch("/skills");
        const data = await res.json();
        if (data.success) {
          setCatalog(data.skills || []);
          if (data.skills?.length > 0) {
            setSelectedSkills([
              { skill_id: String(data.skills[0].id), required_level: 3, is_mandatory: true }
            ]);
          }
        }
      } catch (err) {
        console.error("Failed to load skills catalog:", err);
      }
    };

    loadCatalog();
  }, []);

  const addSkillRequirement = () => {
    const defaultSkillId = catalog.length > 0 ? String(catalog[0].id) : "";
    setSelectedSkills([...selectedSkills, { skill_id: defaultSkillId, required_level: 2, is_mandatory: true }]);
  };

  const removeSkillRequirement = (index) => {
    setSelectedSkills(selectedSkills.filter((_, i) => i !== index));
  };

  const updateSkillRequirement = (index, field, value) => {
    const updated = [...selectedSkills];
    updated[index][field] = value;
    setSelectedSkills(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (!title.trim() || !description.trim()) {
        throw new Error("Job title and description are required.");
      }

      // Format skills payload
      const formattedSkills = selectedSkills
        .filter((s) => s.skill_id)
        .map((s) => ({
          skill_id: Number(s.skill_id),
          required_level: Number(s.required_level),
          is_mandatory: Boolean(s.is_mandatory),
        }));

      const payload = {
        organization_id: user?.organization_id || 1,
        title: title.trim(),
        description: description.trim(),
        opportunity_type: opportunityType,
        location: location.trim(),
        application_url: applicationUrl.trim() || null,
        deadline: deadline ? new Date(deadline).toISOString() : null,
        required_skills: formattedSkills,
      };

      const res = await apiFetch("/opportunities", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to create opportunity.");
      }

      setSuccess("Structured career opportunity published successfully!");
      setTimeout(() => {
        navigate("/provider/opportunities");
      }, 1000);
    } catch (err) {
      console.error("Submit error:", err);
      setError(err.message || "Failed to post opportunity.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8f9fe" }}>
      <Navbar />

      <main style={{ maxWidth: "860px", margin: "0 auto", padding: "36px 24px" }}>
        <div style={{ marginBottom: "28px" }}>
          <Link
            to="/provider"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "#14325C", textDecoration: "none", fontSize: "14px", fontWeight: "700", marginBottom: "16px" }}
          >
            &larr; Partner Dashboard
          </Link>
          <div style={{ display: "inline-block", padding: "4px 12px", background: "#EEF1F6", color: "#14325C", borderRadius: "9999px", fontSize: "12px", fontWeight: "700", marginBottom: "8px" }}>
            PROOF-BASED JOB POSTING
          </div>
          <h1 style={{ fontSize: "28px", fontWeight: "800", color: "#0e1326", margin: "0 0 6px" }}>
            Post a Structured Career Opportunity
          </h1>
          <p style={{ fontSize: "15px", color: "#7882a4", margin: 0 }}>
            Define precise skills and proficiency levels to receive pre-screened, verified candidate shortlists.
          </p>
        </div>

        {error && (
          <div style={{ padding: "14px 18px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", color: "#b91c1c", marginBottom: "20px" }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ padding: "14px 18px", background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: "12px", color: "#065f46", marginBottom: "20px", fontWeight: "600", display: "flex", alignItems: "center", gap: "8px" }}>
            <CheckCircle2 size={18} color="#059669" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ background: "#ffffff", borderRadius: "20px", border: "1px solid #e8ecf8", padding: "32px", boxShadow: "0 8px 24px rgba(20, 50, 92, 0.04)" }}>
          {/* Basic Info */}
          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}>
              Job Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Junior Full-Stack Engineer (Fintech Core)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid #d6ddf3", fontSize: "14px", boxSizing: "border-box" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}>
                Role Type
              </label>
              <select
                value={opportunityType}
                onChange={(e) => setOpportunityType(e.target.value)}
                style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1px solid #d6ddf3", fontSize: "14px" }}
              >
                <option value="Full-time Career Role">Full-time Career Role</option>
                <option value="Associate / Entry-Level">Associate / Entry-Level</option>
                <option value="Engineering Internship">Engineering Internship</option>
                <option value="Contract / Project">Contract / Project</option>
              </select>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}>
                Location
              </label>
              <input
                type="text"
                placeholder="e.g. Accra, Ghana (Hybrid)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid #d6ddf3", fontSize: "14px", boxSizing: "border-box" }}
              />
            </div>
          </div>

          {/* Structured Skills Section */}
          <div style={{ background: "#f8f9fe", padding: "24px", borderRadius: "16px", border: "1px solid #e8ecf8", marginBottom: "28px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <div>
                <h3 style={{ fontSize: "16px", fontWeight: "800", color: "#0e1326", margin: 0 }}>
                  Structured Required Skills & Levels
                </h3>
                <p style={{ fontSize: "13px", color: "#7882a4", margin: "4px 0 0" }}>
                  Candidates will be matched based on university or assessment verified code evidence for these skills.
                </p>
              </div>
              <button
                type="button"
                onClick={addSkillRequirement}
                style={{ background: "#ffffff", border: "1px solid #d6ddf3", color: "#14325C", padding: "6px 14px", borderRadius: "9999px", fontSize: "12px", fontWeight: "700", cursor: "pointer" }}
              >
                + Add Skill
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px" }}>
              {selectedSkills.map((sk, index) => (
                <div key={index} style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", background: "#ffffff", padding: "12px 16px", borderRadius: "12px", border: "1px solid #e8ecf8" }}>
                  <div style={{ flex: "2 1 200px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: "700", color: "#7882a4", marginBottom: "4px" }}>Skill</label>
                    <select
                      value={sk.skill_id}
                      onChange={(e) => updateSkillRequirement(index, "skill_id", e.target.value)}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "13px" }}
                    >
                      {catalog.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ flex: "1 1 140px" }}>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: "700", color: "#7882a4", marginBottom: "4px" }}>Min Level</label>
                    <select
                      value={sk.required_level}
                      onChange={(e) => updateSkillRequirement(index, "required_level", Number(e.target.value))}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: "8px", border: "1px solid #d6ddf3", fontSize: "13px" }}
                    >
                      <option value={1}>Level 1 (Novice)</option>
                      <option value={2}>Level 2 (Competent)</option>
                      <option value={3}>Level 3 (Proficient)</option>
                      <option value={4}>Level 4 (Expert)</option>
                    </select>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "18px" }}>
                    <input
                      type="checkbox"
                      id={`mandatory-${index}`}
                      checked={sk.is_mandatory}
                      onChange={(e) => updateSkillRequirement(index, "is_mandatory", e.target.checked)}
                    />
                    <label htmlFor={`mandatory-${index}`} style={{ fontSize: "12px", fontWeight: "600", color: "#2a324b" }}>
                      Mandatory
                    </label>
                  </div>

                  {selectedSkills.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSkillRequirement(index)}
                      style={{ background: "none", border: "none", color: "#ef4444", fontSize: "18px", cursor: "pointer", marginLeft: "auto", marginTop: "14px" }}
                    >
                      &times;
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}>
              Role Description & Key Deliverables *
            </label>
            <textarea
              required
              rows={5}
              placeholder="Describe the engineering squad, core responsibilities, and key technologies used..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid #d6ddf3", fontSize: "14px", boxSizing: "border-box", fontFamily: "inherit" }}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "32px" }}>
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}>
                Direct Application URL (Optional)
              </label>
              <input
                type="url"
                placeholder="https://company.com/careers/role"
                value={applicationUrl}
                onChange={(e) => setApplicationUrl(e.target.value)}
                style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid #d6ddf3", fontSize: "14px", boxSizing: "border-box" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "700", color: "#0e1326", marginBottom: "6px" }}>
                Application Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                style={{ width: "100%", padding: "12px 16px", borderRadius: "10px", border: "1px solid #d6ddf3", fontSize: "14px", boxSizing: "border-box" }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              background: "#14325C",
              color: "#ffffff",
              border: "none",
              padding: "16px",
              borderRadius: "9999px",
              fontSize: "16px",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 6px 18px rgba(20, 50, 92, 0.3)",
            }}
          >
            {submitting ? "Publishing Role..." : "Publish Structured Opportunity"}
          </button>
        </form>
      </main>
    </div>
  );
}