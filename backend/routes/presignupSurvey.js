const express = require("express");
const crypto = require("crypto");
const pool = require("../db");

const router = express.Router();

// Pre-signup survey is intentionally public (no auth): it is filled in before an
// account exists, keyed only by an anonymous session id.

/**
 * POST /api/presignup-survey
 * Records a pre-signup survey response. Accepts a caller-supplied
 * anonymous_session_id, otherwise generates a UUID.
 */
router.post("/", async (req, res) => {
  try {
    const { anonymous_session_id, status, challenge, referral_source } = req.body;

    const sessionId =
      anonymous_session_id && String(anonymous_session_id).trim()
        ? String(anonymous_session_id).trim()
        : crypto.randomUUID();

    const missing = [];
    if (!status || !String(status).trim()) missing.push("status");
    if (!challenge || !String(challenge).trim()) missing.push("challenge");

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required field(s): ${missing.join(", ")}`,
      });
    }

    const result = await pool.query(
      `INSERT INTO presignup_survey_responses
         (anonymous_session_id, status, challenge, referral_source)
       VALUES ($1, $2, $3, $4)
       RETURNING id, anonymous_session_id, status, challenge, referral_source, created_at`,
      [
        sessionId,
        String(status).trim(),
        String(challenge).trim(),
        referral_source ? String(referral_source).trim() : null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Pre-signup survey response recorded.",
      response: result.rows[0],
    });
  } catch (error) {
    console.error("POST /api/presignup-survey error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while saving pre-signup survey response.",
    });
  }
});

/**
 * GET /api/presignup-survey/:anonymous_session_id
 * Returns the most recent survey response for the anonymous session, or 404.
 * Used to resume/check state — not analytics.
 */
router.get("/:anonymous_session_id", async (req, res) => {
  try {
    const sessionId = String(req.params.anonymous_session_id || "").trim();

    const result = await pool.query(
      `SELECT id, anonymous_session_id, status, challenge, referral_source, converted_member_id, created_at
         FROM presignup_survey_responses
        WHERE anonymous_session_id = $1
        ORDER BY created_at DESC
        LIMIT 1`,
      [sessionId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No pre-signup survey response found for this session.",
        response: null,
      });
    }

    return res.status(200).json({
      success: true,
      response: result.rows[0],
    });
  } catch (error) {
    console.error("GET /api/presignup-survey/:anonymous_session_id error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while retrieving pre-signup survey response.",
    });
  }
});

module.exports = router;
