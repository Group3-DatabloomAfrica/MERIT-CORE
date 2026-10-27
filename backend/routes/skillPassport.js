const express = require("express");
const crypto = require("crypto");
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
      message: "Only member accounts can manage a skill passport.",
    });
  }
  next();
}

// GENERATE (or return the existing) skill passport for the logged-in member.
router.post("/generate", authenticateToken, requireMember, async (req, res) => {
  try {
    const existing = await pool.query(
      `SELECT id, user_id, public_slug, visible_skill_ids, created_at
         FROM skill_passport_settings
        WHERE user_id = $1`,
      [req.user.id]
    );

    if (existing.rows.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Skill passport already exists.",
        passport: existing.rows[0],
      });
    }

    // Crypto-random, URL-safe slug (8 chars). Retry on collisions.
    const MAX_ATTEMPTS = 5;
    let passport = null;

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      const candidate = crypto.randomBytes(6).toString("base64url");

      try {
        const inserted = await pool.query(
          `INSERT INTO skill_passport_settings (user_id, public_slug)
           VALUES ($1, $2)
           RETURNING id, user_id, public_slug, visible_skill_ids, created_at`,
          [req.user.id, candidate]
        );
        passport = inserted.rows[0];
        break;
      } catch (error) {
        if (error.code !== "23505") {
          throw error;
        }

        // A unique violation is either a slug collision or a concurrent create
        // for this same member. Re-check for an existing row before retrying.
        const again = await pool.query(
          `SELECT id, user_id, public_slug, visible_skill_ids, created_at
             FROM skill_passport_settings
            WHERE user_id = $1`,
          [req.user.id]
        );

        if (again.rows.length > 0) {
          return res.status(200).json({
            success: true,
            message: "Skill passport already exists.",
            passport: again.rows[0],
          });
        }
      }
    }

    if (!passport) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate a unique passport slug.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Skill passport generated.",
      passport,
    });
  } catch (error) {
    console.error("POST /passport/generate error:", error);
    return res.status(500).json({ success: false, message: "Failed to generate skill passport." });
  }
});

// UPDATE which of the member's claimed skills are publicly visible.
router.patch("/visibility", authenticateToken, requireMember, async (req, res) => {
  try {
    const { visible_skill_ids } = req.body;

    if (!Array.isArray(visible_skill_ids)) {
      return res.status(400).json({
        success: false,
        message: "visible_skill_ids must be an array of member_skills ids.",
      });
    }

    const ids = visible_skill_ids.map((value) => String(value).trim()).filter((value) => value.length > 0);

    if (ids.some((value) => !/^\d+$/.test(value))) {
      return res.status(400).json({
        success: false,
        message: "visible_skill_ids must contain numeric member_skills ids.",
      });
    }

    // Every id must belong to the logged-in member.
    if (ids.length > 0) {
      const owned = await pool.query(
        `SELECT id FROM member_skills WHERE user_id = $1 AND id = ANY($2::bigint[])`,
        [req.user.id, ids]
      );

      if (owned.rows.length !== new Set(ids).size) {
        return res.status(403).json({
          success: false,
          message: "One or more skill ids do not belong to you.",
        });
      }
    }

    const passportExists = await pool.query(
      `SELECT id FROM skill_passport_settings WHERE user_id = $1`,
      [req.user.id]
    );

    if (passportExists.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No skill passport found. Generate one first.",
      });
    }

    const updated = await pool.query(
      `UPDATE skill_passport_settings
          SET visible_skill_ids = $1::jsonb
        WHERE user_id = $2
        RETURNING id, user_id, public_slug, visible_skill_ids, created_at`,
      [JSON.stringify(ids), req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: "Passport visibility updated.",
      passport: updated.rows[0],
    });
  } catch (error) {
    console.error("PATCH /passport/visibility error:", error);
    return res.status(500).json({ success: false, message: "Failed to update passport visibility." });
  }
});

// PUBLIC passport view (no auth). Exposes only the visible skill list.
router.get("/public/:slug", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim();

    const passportRes = await pool.query(
      `SELECT sps.id, sps.user_id, sps.public_slug, sps.visible_skill_ids, sps.created_at,
              u.full_name AS member_name
         FROM skill_passport_settings sps
         JOIN users u ON u.id = sps.user_id
        WHERE sps.public_slug = $1`,
      [slug]
    );

    if (passportRes.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill passport not found.",
      });
    }

    const passport = passportRes.rows[0];
    const visibleIds = Array.isArray(passport.visible_skill_ids)
      ? passport.visible_skill_ids.map((value) => String(value))
      : [];

    let skills = [];
    if (visibleIds.length > 0) {
      const skillsRes = await pool.query(
        `SELECT
          ms.id,
          s.name AS skill_name,
          s.category AS skill_category,
          s.is_physical_skill,
          s.verification_label_override,
          ms.tier,
          CASE
            WHEN ms.tier = 'verified' THEN COALESCE(s.verification_label_override, 'Verified')
            ELSE 'Declared'
          END AS display_label
         FROM member_skills ms
         JOIN skills s ON ms.skill_id = s.id
        WHERE ms.id = ANY($1::bigint[]) AND ms.user_id = $2
        ORDER BY ms.tier DESC, s.category, s.name`,
        [visibleIds, passport.user_id]
      );
      skills = skillsRes.rows;
    }

    // Public view: exposes the member's name and skills only — no email,
    // user_id, or evidence.
    return res.status(200).json({
      success: true,
      passport: {
        name: passport.member_name,
        public_slug: passport.public_slug,
        created_at: passport.created_at,
      },
      skills,
    });
  } catch (error) {
    console.error("GET /passport/public/:slug error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch public passport." });
  }
});

module.exports = router;
