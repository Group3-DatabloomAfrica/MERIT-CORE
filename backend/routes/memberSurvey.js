const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// Require authentication for all member survey routes
router.use(authenticateToken);

// Role check: Only members (member / student / graduate) can submit or view member surveys
router.use((req, res, next) => {
  if (
    req.user.role !== "member" &&
    req.user.role !== "student" &&
    req.user.role !== "graduate"
  ) {
    return res.status(403).json({
      success: false,
      message: "Only member accounts can access member surveys.",
    });
  }
  next();
});

/**
 * POST /api/member-survey
 * Creates or updates the member survey for the authenticated user.
 */
router.post("/", async (req, res) => {
  try {
    const {
      full_name,
      age,
      email,
      location,
      student_or_graduate,
      skillset,
      skillset_other,
      qualification,
      program_field,
      about_yourself,
    } = req.body;

    // Validate required fields
    const missing = [];
    if (!full_name || !full_name.trim()) missing.push("full_name");
    if (!email || !email.trim()) missing.push("email");
    if (!student_or_graduate || !student_or_graduate.trim()) missing.push("student_or_graduate");
    if (!skillset || !skillset.trim()) missing.push("skillset");
    if (!qualification || !qualification.trim()) missing.push("qualification");
    if (!program_field || !program_field.trim()) missing.push("program_field");

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required field(s): ${missing.join(", ")}`,
      });
    }

    const normStatus = student_or_graduate.trim().toLowerCase();
    if (normStatus !== "student" && normStatus !== "graduate") {
      return res.status(400).json({
        success: false,
        message: "student_or_graduate must be either 'student' or 'graduate'.",
      });
    }

    const parsedAge = age !== undefined && age !== null && age !== "" ? Number(age) : null;
    if (parsedAge !== null && (!Number.isInteger(parsedAge) || parsedAge < 0 || parsedAge > 120)) {
      return res.status(400).json({
        success: false,
        message: "Age must be a valid integer between 0 and 120.",
      });
    }

    const query = `
      INSERT INTO member_surveys (
        user_id,
        full_name,
        age,
        email,
        location,
        student_or_graduate,
        skillset,
        skillset_other,
        qualification,
        program_field,
        about_yourself,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        age = EXCLUDED.age,
        email = EXCLUDED.email,
        location = EXCLUDED.location,
        student_or_graduate = EXCLUDED.student_or_graduate,
        skillset = EXCLUDED.skillset,
        skillset_other = EXCLUDED.skillset_other,
        qualification = EXCLUDED.qualification,
        program_field = EXCLUDED.program_field,
        about_yourself = EXCLUDED.about_yourself,
        updated_at = NOW()
      RETURNING *;
    `;

    const values = [
      req.user.id,
      full_name.trim(),
      parsedAge,
      email.trim(),
      location ? location.trim() : null,
      normStatus,
      skillset.trim(),
      skillset_other ? skillset_other.trim() : null,
      qualification.trim(),
      program_field.trim(),
      about_yourself ? about_yourself.trim() : null,
    ];

    const result = await pool.query(query, values);

    return res.status(200).json({
      success: true,
      message: "Member survey submitted successfully.",
      survey: result.rows[0],
    });
  } catch (error) {
    console.error("POST /api/member-survey error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while processing member survey.",
    });
  }
});

/**
 * GET /api/member-survey
 * Returns the authenticated member's survey data, or 404 if not yet submitted.
 */
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM member_surveys WHERE user_id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No member survey found for this user.",
        survey: null,
      });
    }

    return res.status(200).json({
      success: true,
      survey: result.rows[0],
    });
  } catch (error) {
    console.error("GET /api/member-survey error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while retrieving member survey.",
    });
  }
});

module.exports = router;
