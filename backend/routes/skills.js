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

module.exports = router;
