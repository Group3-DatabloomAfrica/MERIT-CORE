const express = require("express");
const nodemailer = require("nodemailer");
const pool = require("../db");

const router = express.Router();

const { transporter } = require("../emailService");
const emailUser = process.env.EMAIL_USER;

/**
 * POST /api/contact
 * Public endpoint to submit a contact inquiry.
 */
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    const missing = [];
    if (!name || !name.trim()) missing.push("name");
    if (!email || !email.trim()) missing.push("email");
    if (!message || !message.trim()) missing.push("message");

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required field(s): ${missing.join(", ")}`,
      });
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required.",
      });
    }

    const query = `
      INSERT INTO contact_messages (name, email, message, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING *;
    `;

    const values = [name.trim(), email.trim(), message.trim()];
    const result = await pool.query(query, values);

    // Send email notification to adinkrahkwesi905@gmail.com
    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"MERIT-CORE" <${process.env.EMAIL_USER}>`,
          to: "adinkrahkwesi905@gmail.com",
          subject: "New Contact Form Submission - MERIT-CORE",
          text: `New Contact Form Submission - MERIT-CORE\n\nName: ${name.trim()}\nEmail: ${email.trim()}\n\nMessage:\n${message.trim()}\n`,
        });
      } catch (emailError) {
        console.error("Failed to send contact notification email:", emailError.message);
      }
    }

    return res.status(201).json({
      success: true,
      message: "Contact message submitted successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while processing contact message.",
    });
  }
});

module.exports = router;
