const express = require("express");
const router = express.Router();
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

// Helper function to calculate explainable match between member skills and opportunity requirements
async function calculateOpportunityMatch(userId, opportunityId) {
  // 1. Fetch required skills for the opportunity
  const oppSkillsRes = await pool.query(
    `SELECT os.skill_id, s.name AS skill_name, os.required_level, os.is_mandatory
     FROM opportunity_skills os
     JOIN skills s ON os.skill_id = s.id
     WHERE os.opportunity_id = $1`,
    [opportunityId]
  );
  const requiredSkills = oppSkillsRes.rows;

  if (requiredSkills.length === 0) {
    return {
      score: 100,
      summary: "This opportunity does not have strict skill requirements specified.",
      matched: [],
      gaps: []
    };
  }

  // 2. Fetch member's skills with verification status
  const memberSkillsRes = await pool.query(
    `SELECT ms.skill_id, s.name AS skill_name, ms.self_level, ms.verified_level, ms.verification_status, ms.evidence_url, ms.evidence_title
     FROM member_skills ms
     JOIN skills s ON ms.skill_id = s.id
     WHERE ms.user_id = $1`,
    [userId]
  );
  const memberSkillsMap = {};
  for (const ms of memberSkillsRes.rows) {
    memberSkillsMap[ms.skill_id] = ms;
  }

  const matched = [];
  const gaps = [];
  let totalPoints = 0;
  const maxPoints = requiredSkills.length * 100;

  for (const req of requiredSkills) {
    const memberSkill = memberSkillsMap[req.skill_id];

    if (!memberSkill) {
      gaps.push({
        skill_id: req.skill_id,
        skill_name: req.skill_name,
        required_level: req.required_level,
        is_mandatory: req.is_mandatory,
        status: "missing",
        reason: `Missing required ${req.skill_name} (Level ${req.required_level}).`
      });
      continue;
    }

    const effectiveLevel = memberSkill.verified_level || memberSkill.self_level;
    const isVerified = memberSkill.verification_status === "verified";

    if (effectiveLevel >= req.required_level) {
      // Full match
      const skillScore = isVerified ? 100 : 80;
      totalPoints += skillScore;
      matched.push({
        skill_id: req.skill_id,
        skill_name: req.skill_name,
        required_level: req.required_level,
        user_level: effectiveLevel,
        is_verified: isVerified,
        evidence_title: memberSkill.evidence_title,
        evidence_url: memberSkill.evidence_url,
        status: isVerified ? "verified_match" : "self_reported_match",
        reason: isVerified
          ? `Verified at Level ${effectiveLevel} (Requirement: Level ${req.required_level}).`
          : `Self-reported at Level ${effectiveLevel} (Awaiting university sign-off).`
      });
    } else {
      // Partial match
      const ratio = effectiveLevel / req.required_level;
      const skillScore = Math.round(ratio * (isVerified ? 70 : 50));
      totalPoints += skillScore;
      gaps.push({
        skill_id: req.skill_id,
        skill_name: req.skill_name,
        required_level: req.required_level,
        user_level: effectiveLevel,
        is_verified: isVerified,
        status: "partial_gap",
        reason: `Current Level ${effectiveLevel} is below required Level ${req.required_level}.`
      });
    }
  }

  const overallScore = Math.min(100, Math.round(totalPoints / maxPoints * 100));

  return {
    score: overallScore,
    matched,
    gaps,
    summary: `${matched.length} of ${requiredSkills.length} required skills satisfied with verified evidence.`
  };
}

// GET match score and explainable gap breakdown for an opportunity
router.get("/match/:opportunityId", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const opportunityId = req.params.opportunityId;
    const matchData = await calculateOpportunityMatch(userId, opportunityId);

    return res.status(200).json({
      success: true,
      match: matchData
    });
  } catch (error) {
    console.error("GET /applications/match error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to calculate skill match."
    });
  }
});

// POST submit application with consent
router.post("/", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { opportunity_id, cover_note, consent_to_contact = true } = req.body;

    if (!opportunity_id) {
      return res.status(400).json({
        success: false,
        message: "Opportunity ID is required."
      });
    }

    // Check if already applied
    const existing = await pool.query(
      `SELECT id FROM applications WHERE user_id = $1 AND opportunity_id = $2`,
      [userId, opportunity_id]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "You have already applied to this opportunity."
      });
    }

    // Calculate explainable match score
    const match = await calculateOpportunityMatch(userId, opportunity_id);

    const insertRes = await pool.query(
      `INSERT INTO applications
        (user_id, opportunity_id, match_score, match_explanation, consent_to_contact, status, cover_note)
       VALUES ($1, $2, $3, $4, $5, 'submitted', $6)
       RETURNING id, user_id, opportunity_id, match_score, status, applied_at`,
      [userId, opportunity_id, match.score, JSON.stringify(match), consent_to_contact, cover_note || null]
    );

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully with verified skill signals.",
      application: insertRes.rows[0],
      match
    });
  } catch (error) {
    console.error("POST /applications error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to submit application."
    });
  }
});

// GET my applications (for Members)
router.get("/my", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      `SELECT
        app.id,
        app.opportunity_id,
        app.match_score,
        app.match_explanation,
        app.consent_to_contact,
        app.status,
        app.cover_note,
        app.applied_at,
        op.title AS opportunity_title,
        op.opportunity_type,
        op.location,
        o.id AS organization_id,
        o.name AS organization_name,
        o.email AS organization_email
       FROM applications app
       JOIN opportunities op ON app.opportunity_id = op.id
       JOIN organizations o ON op.organization_id = o.id
       WHERE app.user_id = $1
       ORDER BY app.applied_at DESC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      applications: result.rows
    });
  } catch (error) {
    console.error("GET /applications/my error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve applications."
    });
  }
});

// GET applications for an opportunity (for Hiring Partners)
router.get("/opportunity/:opportunityId", authenticateToken, async (req, res) => {
  try {
    const opportunityId = req.params.opportunityId;
    const result = await pool.query(
      `SELECT
        app.id AS application_id,
        app.opportunity_id,
        app.match_score,
        app.match_explanation,
        app.consent_to_contact,
        app.status,
        app.cover_note,
        app.applied_at,
        u.id AS candidate_id,
        u.full_name AS candidate_name,
        u.email AS candidate_email,
        sp.institution_name,
        sp.degree_name,
        sp.graduation_year,
        sp.skills_summary
       FROM applications app
       JOIN users u ON app.user_id = u.id
       LEFT JOIN student_profiles sp ON u.id = sp.user_id
       WHERE app.opportunity_id = $1
       ORDER BY app.match_score DESC, app.applied_at ASC`,
      [opportunityId]
    );

    return res.status(200).json({
      success: true,
      applications: result.rows
    });
  } catch (error) {
    console.error("GET /applications/opportunity/:opportunityId error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve applicants."
    });
  }
});

// PATCH update application status (for Hiring Partners)
router.patch("/:id/status", authenticateToken, async (req, res) => {
  try {
    const appId = req.params.id;
    const { status } = req.body;

    const validStatuses = ["submitted", "under_review", "shortlisted", "interview", "offered", "rejected"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`
      });
    }

    const result = await pool.query(
      `UPDATE applications
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, status, updated_at`,
      [status, appId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Application not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: `Status updated to ${status}.`,
      application: result.rows[0]
    });
  } catch (error) {
    console.error("PATCH /applications/:id/status error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update application status."
    });
  }
});

module.exports = router;
