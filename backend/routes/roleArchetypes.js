const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// Member-only guard (mirrors the role check in skills.js / memberSurvey.js).
function requireMember(req, res, next) {
  if (
    req.user.role !== "member" &&
    req.user.role !== "student" &&
    req.user.role !== "graduate"
  ) {
    return res.status(403).json({
      success: false,
      message: "Only member accounts can view role skill gaps.",
    });
  }
  next();
}

// LIST published role archetypes (public — used to populate a dropdown/list).
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, track
         FROM role_archetypes
        WHERE is_published = true
        ORDER BY track, name`
    );

    return res.status(200).json({ success: true, role_archetypes: result.rows });
  } catch (error) {
    console.error("GET /role-archetypes error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch role archetypes." });
  }
});

// SKILL GAP for a role archetype compared against the logged-in member's claims.
router.get("/:id/gap", authenticateToken, requireMember, async (req, res) => {
  try {
    const archetypeId = req.params.id;

    const archetypeRes = await pool.query(
      `SELECT id, name, track, is_published FROM role_archetypes WHERE id = $1`,
      [archetypeId]
    );

    if (archetypeRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Role archetype not found.",
      });
    }

    const archetype = archetypeRes.rows[0];

    // Unpublished roles are not an error — return a clear placeholder.
    if (!archetype.is_published) {
      return res.status(200).json({
        success: true,
        published: false,
        message:
          "Requirements for this role are being sourced from real industry evidence — coming soon.",
        archetype: {
          id: archetype.id,
          name: archetype.name,
          track: archetype.track,
        },
        gap: [],
      });
    }

    const requirementsRes = await pool.query(
      `SELECT r.id, r.skill_id, s.name AS skill_name, s.category AS skill_category, r.required_level
         FROM role_archetype_requirements r
         JOIN skills s ON r.skill_id = s.id
        WHERE r.role_archetype_id = $1
        ORDER BY r.required_level DESC, s.name`,
      [archetypeId]
    );

    const claimsRes = await pool.query(
      `SELECT skill_id, tier, self_level FROM member_skills WHERE user_id = $1`,
      [req.user.id]
    );

    const claimBySkill = new Map(
      claimsRes.rows.map((claim) => [String(claim.skill_id), claim])
    );

    // A requirement is "met" when the member has a VERIFIED claim at a
    // self_level >= required_level. Claimed-but-not-verified is "not_met".
    const gap = requirementsRes.rows.map((requirement) => {
      const claim = claimBySkill.get(String(requirement.skill_id));

      let status = "not_claimed";
      if (claim) {
        status =
          claim.tier === "verified" && claim.self_level >= requirement.required_level
            ? "met"
            : "not_met";
      }

      return {
        skill_id: requirement.skill_id,
        skill_name: requirement.skill_name,
        skill_category: requirement.skill_category,
        required_level: requirement.required_level,
        claimed: Boolean(claim),
        tier: claim ? claim.tier : null,
        self_level: claim ? claim.self_level : null,
        status,
      };
    });

    return res.status(200).json({
      success: true,
      published: true,
      archetype: {
        id: archetype.id,
        name: archetype.name,
        track: archetype.track,
      },
      gap,
    });
  } catch (error) {
    console.error("GET /role-archetypes/:id/gap error:", error);
    return res.status(500).json({ success: false, message: "Failed to compute skill gap." });
  }
});

module.exports = router;
