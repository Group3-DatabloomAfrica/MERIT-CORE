const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// All saved-opportunity operations belong to the authenticated student.
router.use(authenticateToken);
router.use((req, res, next) => {
  if (req.user.role !== "student" && req.user.role !== "graduate" && req.user.role !== "member") {
    return res.status(403).json({ success: false, message: "Only student accounts can manage saved opportunities." });
  }
  next();
});

router.post("/", async (req, res) => {
  try {
    const opportunityId = Number(req.body.opportunity_id);
    if (!Number.isSafeInteger(opportunityId) || opportunityId <= 0) {
      return res.status(400).json({ success: false, message: "A valid opportunity_id is required." });
    }

    const result = await pool.query(
      `INSERT INTO saved_opportunities (user_id, opportunity_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, opportunity_id) DO NOTHING
       RETURNING *`,
      [req.user.id, opportunityId]
    );

    if (result.rows.length === 0) {
      return res.status(200).json({ success: true, message: "Opportunity is already saved." });
    }
    return res.status(201).json({ success: true, message: "Opportunity saved successfully.", savedOpportunity: result.rows[0] });
  } catch (error) {
    if (error.code === "23503") return res.status(404).json({ success: false, message: "Opportunity not found." });
    console.error("POST /saved-opportunities failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to save opportunity." });
  }
});

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT so.id AS saved_id, so.saved_at, op.id, op.title, op.description,
              op.opportunity_type, op.location, op.application_url, op.deadline,
              o.name AS organization
       FROM saved_opportunities so
       INNER JOIN opportunities op ON so.opportunity_id = op.id
       INNER JOIN organizations o ON op.organization_id = o.id
       WHERE so.user_id = $1
       ORDER BY so.saved_at DESC`,
      [req.user.id]
    );
    return res.status(200).json({ success: true, opportunities: result.rows });
  } catch (error) {
    console.error("GET /saved-opportunities failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch saved opportunities." });
  }
});

router.delete("/:opportunityId", async (req, res) => {
  const opportunityId = Number(req.params.opportunityId);
  if (!Number.isSafeInteger(opportunityId) || opportunityId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid opportunity ID." });
  }
  try {
    const result = await pool.query(
      "DELETE FROM saved_opportunities WHERE user_id = $1 AND opportunity_id = $2 RETURNING id",
      [req.user.id, opportunityId]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, message: "Saved opportunity not found." });
    return res.status(200).json({ success: true, message: "Opportunity removed from saved opportunities." });
  } catch (error) {
    console.error("DELETE /saved-opportunities failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to remove saved opportunity." });
  }
});

module.exports = router;
