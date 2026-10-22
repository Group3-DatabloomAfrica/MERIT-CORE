const express = require("express");
const router = express.Router();
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

// Helper to check university admin or platform admin role
function requireVerifierRole(req, res, next) {
  const role = req.user?.role;
  if (role === "university_admin" || role === "platform_admin") {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: "Access restricted to University Verifiers and Platform Admins."
  });
}

// GET pending verifications queue
router.get("/queue", authenticateToken, requireVerifierRole, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        sv.id AS verification_id,
        sv.status AS verification_status,
        sv.created_at AS submitted_at,
        ms.id AS member_skill_id,
        ms.self_level,
        ms.verified_level,
        ms.evidence_url,
        ms.evidence_title,
        ms.evidence_type,
        s.name AS skill_name,
        s.category AS skill_category,
        u.id AS member_id,
        u.full_name AS member_name,
        u.email AS member_email,
        sp.institution_name,
        sp.degree_name,
        o.id AS assigned_org_id,
        o.name AS assigned_org_name
       FROM skill_verifications sv
       JOIN member_skills ms ON sv.member_skill_id = ms.id
       JOIN skills s ON ms.skill_id = s.id
       JOIN users u ON ms.user_id = u.id
       LEFT JOIN student_profiles sp ON u.id = sp.user_id
       LEFT JOIN organizations o ON sv.assigned_org_id = o.id
       WHERE sv.status = 'pending'
       ORDER BY sv.created_at ASC`
    );

    return res.status(200).json({
      success: true,
      queue: result.rows
    });
  } catch (error) {
    console.error("GET /verifications/queue error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve verifications queue."
    });
  }
});

// POST review action (approve or reject coursework/project evidence)
router.post("/review/:verificationId", authenticateToken, requireVerifierRole, async (req, res) => {
  const client = await pool.connect();
  try {
    const verificationId = req.params.verificationId;
    const { action, verified_level, feedback } = req.body;
    const reviewerId = req.user.id;

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be either 'approve' or 'reject'."
      });
    }

    await client.query("BEGIN");

    // Fetch the verification entry
    const verifRes = await client.query(
      `SELECT sv.id, sv.member_skill_id, sv.assigned_org_id, ms.self_level
       FROM skill_verifications sv
       JOIN member_skills ms ON sv.member_skill_id = ms.id
       WHERE sv.id = $1`,
      [verificationId]
    );

    if (verifRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        success: false,
        message: "Verification request not found."
      });
    }

    const { member_skill_id, assigned_org_id, self_level } = verifRes.rows[0];

    const finalStatus = action === "approve" ? "approved" : "rejected";
    const memberSkillStatus = action === "approve" ? "verified" : "rejected";
    const levelToSet = action === "approve" ? (verified_level || self_level) : null;

    // Update skill_verifications record
    await client.query(
      `UPDATE skill_verifications
       SET status = $1, reviewer_id = $2, feedback = $3, reviewed_at = NOW()
       WHERE id = $4`,
      [finalStatus, reviewerId, feedback || null, verificationId]
    );

    // Update member_skills record
    await client.query(
      `UPDATE member_skills
       SET verification_status = $1,
           verified_level = $2,
           verified_by_org_id = $3,
           verified_at = NOW(),
           verifier_notes = $4,
           updated_at = NOW()
       WHERE id = $5`,
      [memberSkillStatus, levelToSet, assigned_org_id, feedback || null, member_skill_id]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: action === "approve" ? "Evidence verified and skill certified successfully." : "Submission rejected with feedback.",
      status: memberSkillStatus,
      verified_level: levelToSet
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("POST /verifications/review error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to submit verification review."
    });
  } finally {
    client.release();
  }
});

module.exports = router;
