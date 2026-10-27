const express = require("express");
const router = express.Router();
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

// GET all skills from standard catalog
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, slug, category, description FROM skills ORDER BY category, name`
    );
    return res.status(200).json({ success: true, skills: result.rows });
  } catch (error) {
    console.error("GET /skills error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch skills catalog." });
  }
});

// GET skills for a member with verified evidence
router.get("/member/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const result = await pool.query(
      `SELECT
        ms.id,
        ms.user_id,
        ms.skill_id,
        s.name AS skill_name,
        s.category AS skill_category,
        ms.self_level,
        ms.verified_level,
        ms.evidence_url,
        ms.evidence_title,
        ms.evidence_type,
        ms.verification_status,
        ms.verifier_notes,
        ms.verified_at,
        o.name AS verified_by_org_name
       FROM member_skills ms
       JOIN skills s ON ms.skill_id = s.id
       LEFT JOIN organizations o ON ms.verified_by_org_id = o.id
       WHERE ms.user_id = $1
       ORDER BY ms.verification_status DESC, ms.self_level DESC`,
      [userId]
    );

    return res.status(200).json({ success: true, skills: result.rows });
  } catch (error) {
    console.error("GET /skills/member/:userId error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch member skills." });
  }
});

// ADD or UPDATE a member's skill + verifiable project evidence
router.post("/member", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      skill_id,
      self_level,
      evidence_url,
      evidence_title,
      evidence_type = "github_repo",
      assign_org_id = null
    } = req.body;

    if (!skill_id || !self_level || self_level < 1 || self_level > 4) {
      return res.status(400).json({
        success: false,
        message: "Skill ID and proficiency level (1-4) are required."
      });
    }

    // Insert or update member_skills
    const upsertRes = await pool.query(
      `INSERT INTO member_skills
        (user_id, skill_id, self_level, evidence_url, evidence_title, evidence_type, verification_status, verified_by_org_id)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7)
       ON CONFLICT (user_id, skill_id) DO UPDATE SET
         self_level = EXCLUDED.self_level,
         evidence_url = EXCLUDED.evidence_url,
         evidence_title = EXCLUDED.evidence_title,
         evidence_type = EXCLUDED.evidence_type,
         verification_status = 'pending',
         verified_by_org_id = COALESCE(EXCLUDED.verified_by_org_id, member_skills.verified_by_org_id),
         updated_at = NOW()
       RETURNING id, user_id, skill_id, self_level, evidence_url, evidence_title, verification_status`,
      [userId, skill_id, self_level, evidence_url || null, evidence_title || null, evidence_type, assign_org_id || null]
    );

    const memberSkill = upsertRes.rows[0];

    // Enqueue verification request for university/training provider review
    if (evidence_url) {
      await pool.query(
        `INSERT INTO skill_verifications (member_skill_id, assigned_org_id, status)
         VALUES ($1, $2, 'pending')
         ON CONFLICT DO NOTHING`,
        [memberSkill.id, assign_org_id || null]
      );
    }

    return res.status(201).json({
      success: true,
      message: "Skill and evidence submitted for verification.",
      skill: memberSkill
    });
  } catch (error) {
    console.error("POST /skills/member error:", error);
    return res.status(500).json({ success: false, message: "Failed to record skill." });
  }
});

// DELETE a member's skill
router.delete("/member/:skillId", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const skillId = req.params.skillId;

    await pool.query(
      `DELETE FROM member_skills WHERE user_id = $1 AND (id = $2 OR skill_id = $2)`,
      [userId, skillId]
    );

    return res.status(200).json({ success: true, message: "Skill removed." });
  } catch (error) {
    console.error("DELETE /skills/member/:skillId error:", error);
    return res.status(500).json({ success: false, message: "Failed to remove skill." });
  }
});

// ---------------------------------------------------------------------------
// Phase 1 skill claims (declared tier -> verification via assessment)
// ---------------------------------------------------------------------------

// Member-only guard (mirrors the role check in memberSurvey.js).
function requireMember(req, res, next) {
  if (
    req.user.role !== "member" &&
    req.user.role !== "student" &&
    req.user.role !== "graduate"
  ) {
    return res.status(403).json({
      success: false,
      message: "Only member accounts can manage skill claims.",
    });
  }
  next();
}

// Basic URL format check (plain text URL only — no upload logic).
function isValidUrl(value) {
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

// CLAIM a skill (declared tier). tier is never client-settable here — it only
// becomes 'verified' through assessment grading (see routes/assessments.js).
router.post("/claim", authenticateToken, requireMember, async (req, res) => {
  try {
    const userId = req.user.id;
    const { skill_id, evidence_url } = req.body;

    if (!skill_id) {
      return res.status(400).json({
        success: false,
        message: "skill_id is required.",
      });
    }

    const trimmedEvidence =
      evidence_url !== undefined && evidence_url !== null && String(evidence_url).trim() !== ""
        ? String(evidence_url).trim()
        : null;

    if (trimmedEvidence && !isValidUrl(trimmedEvidence)) {
      return res.status(400).json({
        success: false,
        message: "evidence_url must be a valid http(s) URL.",
      });
    }

    const result = await pool.query(
      `INSERT INTO member_skills (user_id, skill_id, evidence_url, tier)
       VALUES ($1, $2, $3, 'declared')
       ON CONFLICT (user_id, skill_id) DO NOTHING
       RETURNING id, user_id, skill_id, evidence_url, tier, expires_at, created_at`,
      [userId, skill_id, trimmedEvidence]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "You have already claimed this skill. Update the existing claim instead.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Skill claimed successfully.",
      claim: result.rows[0],
    });
  } catch (error) {
    console.error("POST /skills/claim error:", error);
    if (error.code === "23503") {
      return res.status(400).json({ success: false, message: "Unknown skill_id." });
    }
    return res.status(500).json({ success: false, message: "Failed to record skill claim." });
  }
});

// LIST the logged-in member's claims, joined with skill catalog metadata.
router.get("/my-claims", authenticateToken, requireMember, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        ms.id,
        ms.user_id,
        ms.skill_id,
        s.name AS skill_name,
        s.category AS skill_category,
        s.is_physical_skill,
        s.verification_label_override,
        ms.tier,
        ms.self_level,
        ms.evidence_url,
        ms.expires_at,
        ms.created_at,
        ms.updated_at,
        CASE
          WHEN ms.tier = 'verified' THEN COALESCE(s.verification_label_override, 'Verified')
          ELSE 'Declared'
        END AS display_label
       FROM member_skills ms
       JOIN skills s ON ms.skill_id = s.id
       WHERE ms.user_id = $1
       ORDER BY ms.tier DESC, s.category, s.name`,
      [req.user.id]
    );

    return res.status(200).json({ success: true, claims: result.rows });
  } catch (error) {
    console.error("GET /skills/my-claims error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch skill claims." });
  }
});

// UPDATE evidence on an owned claim. Only evidence_url is mutable here — tier
// changes are exclusively driven by assessment grading.
router.patch("/claim/:member_skill_id", authenticateToken, requireMember, async (req, res) => {
  try {
    const userId = req.user.id;
    const claimId = req.params.member_skill_id;

    if (Object.prototype.hasOwnProperty.call(req.body, "tier")) {
      return res.status(400).json({
        success: false,
        message: "tier cannot be set directly; it is assigned through skill assessment.",
      });
    }

    const { evidence_url } = req.body;

    if (evidence_url === undefined) {
      return res.status(400).json({
        success: false,
        message: "evidence_url is required.",
      });
    }

    const trimmedEvidence =
      evidence_url !== null && String(evidence_url).trim() !== ""
        ? String(evidence_url).trim()
        : null;

    if (trimmedEvidence && !isValidUrl(trimmedEvidence)) {
      return res.status(400).json({
        success: false,
        message: "evidence_url must be a valid http(s) URL.",
      });
    }

    const result = await pool.query(
      `UPDATE member_skills
          SET evidence_url = $1, updated_at = NOW()
        WHERE id = $2 AND user_id = $3
        RETURNING id, user_id, skill_id, evidence_url, tier, expires_at, updated_at`,
      [trimmedEvidence, claimId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill claim not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill claim updated.",
      claim: result.rows[0],
    });
  } catch (error) {
    console.error("PATCH /skills/claim/:member_skill_id error:", error);
    return res.status(500).json({ success: false, message: "Failed to update skill claim." });
  }
});

// DELETE a member's skill claim (ownership-enforced). Member can remove any
// of their own claims regardless of tier (declared or verified).
router.delete("/claim/:member_skill_id", authenticateToken, requireMember, async (req, res) => {
  try {
    const userId = req.user.id;
    const claimId = req.params.member_skill_id;

    const result = await pool.query(
      `DELETE FROM member_skills WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [claimId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill claim not found or not owned by you."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill claim removed."
    });
  } catch (error) {
    console.error("DELETE /skills/claim/:member_skill_id error:", error);
    return res.status(500).json({ success: false, message: "Failed to remove skill claim." });
  }
});

module.exports = router;
