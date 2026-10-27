const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// Any logged-in user (not just members) may manage their own consent settings.
router.use(authenticateToken);

/**
 * GET /api/consent
 * Returns the user's consent row, or a default (data_sharing_enabled: false)
 * if no row exists yet.
 */
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, data_sharing_enabled, updated_at
         FROM consent_settings
        WHERE user_id = $1`,
      [req.user.id]
    );

    const consent =
      result.rows.length > 0
        ? result.rows[0]
        : { user_id: req.user.id, data_sharing_enabled: false, updated_at: null };

    return res.status(200).json({ success: true, consent });
  } catch (error) {
    console.error("GET /api/consent error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while retrieving consent settings.",
    });
  }
});

/**
 * PATCH /api/consent
 * Upserts the user's data_sharing_enabled flag.
 */
router.patch("/", async (req, res) => {
  try {
    const { data_sharing_enabled } = req.body;

    if (typeof data_sharing_enabled !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "data_sharing_enabled must be a boolean.",
      });
    }

    const result = await pool.query(
      `INSERT INTO consent_settings (user_id, data_sharing_enabled, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (user_id) DO UPDATE SET
         data_sharing_enabled = EXCLUDED.data_sharing_enabled,
         updated_at = NOW()
       RETURNING id, user_id, data_sharing_enabled, updated_at`,
      [req.user.id, data_sharing_enabled]
    );

    return res.status(200).json({
      success: true,
      message: "Consent settings updated.",
      consent: result.rows[0],
    });
  } catch (error) {
    console.error("PATCH /api/consent error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while updating consent settings.",
    });
  }
});

module.exports = router;
