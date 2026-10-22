const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authenticateToken);
router.use((req, res, next) => {
  if (req.user.role !== "student" && req.user.role !== "graduate" && req.user.role !== "member") {
    return res.status(403).json({ success: false, message: "Only student accounts can manage reminders." });
  }
  next();
});

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT r.id, r.user_id, r.opportunity_id, r.remind_at, r.is_sent, r.created_at,
              o.title, o.description, o.opportunity_type, o.location, o.application_url,
              o.deadline, org.name AS organization
       FROM reminders r
       INNER JOIN opportunities o ON r.opportunity_id = o.id
       INNER JOIN organizations org ON o.organization_id = org.id
       WHERE r.user_id = $1
       ORDER BY o.deadline ASC`,
      [req.user.id]
    );
    return res.json({ success: true, reminders: result.rows });
  } catch (error) {
    console.error("Fetching reminders failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch reminders." });
  }
});

router.post("/", async (req, res) => {
  try {
    const opportunityId = Number(req.body.opportunity_id);
    const { remind_at } = req.body;
    if (!Number.isSafeInteger(opportunityId) || opportunityId <= 0) {
      return res.status(400).json({ success: false, message: "A valid opportunity_id is required." });
    }
    if (typeof remind_at !== "string" || !remind_at.trim()) {
      return res.status(400).json({ success: false, message: "Reminder date and time are required." });
    }
    const reminderDate = new Date(remind_at);
    if (Number.isNaN(reminderDate.getTime()) || reminderDate <= new Date()) {
      return res.status(400).json({ success: false, message: "Reminder must be set to a valid future date and time." });
    }
    const opportunityResult = await pool.query(
      "SELECT id, deadline FROM opportunities WHERE id = $1",
      [opportunityId]
    );
    if (!opportunityResult.rows.length) return res.status(404).json({ success: false, message: "Opportunity not found." });
    const deadline = opportunityResult.rows[0].deadline;
    if (deadline && reminderDate >= new Date(deadline)) {
      return res.status(400).json({ success: false, message: "Reminder must be set before the opportunity deadline." });
    }
    const result = await pool.query(
      `INSERT INTO reminders (user_id, opportunity_id, remind_at, is_sent)
       VALUES ($1, $2, $3, FALSE) RETURNING *`,
      [req.user.id, opportunityId, reminderDate]
    );
    return res.status(201).json({ success: true, message: "Reminder created successfully.", reminder: result.rows[0] });
  } catch (error) {
    console.error("Creating reminder failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to create reminder." });
  }
});

router.delete("/:reminderId", async (req, res) => {
  const reminderId = Number(req.params.reminderId);
  if (!Number.isSafeInteger(reminderId) || reminderId <= 0) {
    return res.status(400).json({ success: false, message: "Invalid reminder ID." });
  }
  try {
    const result = await pool.query(
      "DELETE FROM reminders WHERE id = $1 AND user_id = $2 RETURNING id",
      [reminderId, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ success: false, message: "Reminder not found." });
    return res.json({ success: true, message: "Reminder deleted successfully." });
  } catch (error) {
    console.error("Deleting reminder failed:", error.message);
    return res.status(500).json({ success: false, message: "Failed to delete reminder." });
  }
});

module.exports = router;
