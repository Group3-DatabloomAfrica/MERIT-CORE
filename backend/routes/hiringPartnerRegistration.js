const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// Require authentication for all hiring partner registration routes
router.use(authenticateToken);

// Role check: Only hiring partners (hiring_partner / employer / company_admin) can access
router.use((req, res, next) => {
  if (
    req.user.role !== "hiring_partner" &&
    req.user.role !== "employer" &&
    req.user.role !== "company_admin"
  ) {
    return res.status(403).json({
      success: false,
      message: "Only hiring partner accounts can access hiring partner registration.",
    });
  }
  next();
});

/**
 * POST /api/hiring-partner-registration
 * Creates or updates the registration for the authenticated hiring partner.
 */
router.post("/", async (req, res) => {
  try {
    const {
      company_name,
      registrant_name,
      email,
      location,
      website,
      industry,
      company_size,
      contact_title,
    } = req.body;

    // Validate required fields
    const missing = [];
    if (!company_name || !company_name.trim()) missing.push("company_name");
    if (!registrant_name || !registrant_name.trim()) missing.push("registrant_name");
    if (!email || !email.trim()) missing.push("email");

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required field(s): ${missing.join(", ")}`,
      });
    }

    const query = `
      INSERT INTO hiring_partner_registrations (
        user_id,
        company_name,
        registrant_name,
        email,
        location,
        website,
        industry,
        company_size,
        contact_title,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        company_name = EXCLUDED.company_name,
        registrant_name = EXCLUDED.registrant_name,
        email = EXCLUDED.email,
        location = EXCLUDED.location,
        website = EXCLUDED.website,
        industry = EXCLUDED.industry,
        company_size = EXCLUDED.company_size,
        contact_title = EXCLUDED.contact_title,
        updated_at = NOW()
      RETURNING *;
    `;

    const values = [
      req.user.id,
      company_name.trim(),
      registrant_name.trim(),
      email.trim(),
      location ? location.trim() : null,
      website ? website.trim() : null,
      industry ? industry.trim() : null,
      company_size ? company_size.trim() : null,
      contact_title ? contact_title.trim() : null,
    ];

    const result = await pool.query(query, values);

    return res.status(200).json({
      success: true,
      message: "Hiring partner registration submitted successfully.",
      registration: result.rows[0],
    });
  } catch (error) {
    console.error("POST /api/hiring-partner-registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while processing hiring partner registration.",
    });
  }
});

/**
 * GET /api/hiring-partner-registration
 * Returns the authenticated hiring partner's registration data, or 404 if not found.
 */
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM hiring_partner_registrations WHERE user_id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No hiring partner registration found for this user.",
        registration: null,
      });
    }

    return res.status(200).json({
      success: true,
      registration: result.rows[0],
    });
  } catch (error) {
    console.error("GET /api/hiring-partner-registration error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while retrieving hiring partner registration.",
    });
  }
});

module.exports = router;
