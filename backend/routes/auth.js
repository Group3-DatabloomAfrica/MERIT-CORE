const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const pool = require("../db");
const { sendVerificationEmail, transporter } = require("../emailService");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || "merit-core-jwt-secret-dev-2026";
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Map aliases to canonical roles
function normalizeRole(role) {
  if (!role) return "member";
  const r = String(role).trim().toLowerCase();
  if (r === "student" || r === "graduate" || r === "member") return "member";
  if (r === "employer" || r === "hiring_partner" || r === "company_admin") return "hiring_partner";
  if (r === "university_admin") return "university_admin";
  if (r === "platform_admin") return "platform_admin";
  return "member";
}

// Register a user with persona (member, hiring_partner, university_admin)
router.post("/register", async (req, res) => {
  try {
    const { full_name, email, password, role = "member", organization_name } = req.body;

    if (
      typeof full_name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !full_name.trim() ||
      !email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: "Full name, valid email, and password of at least 8 characters are required."
      });
    }

    const canonicalRole = normalizeRole(role);
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE LOWER(email) = $1",
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const verificationTokenHash = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    const verificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Always create user unverified — signup code must be confirmed first
    const result = await pool.query(
      `INSERT INTO users
        (
          full_name,
          email,
          password_hash,
          role,
          is_verified,
          verification_token_hash,
          verification_token_expires_at
        )
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, full_name, email, role, is_verified, created_at`,
      [
        full_name.trim(),
        normalizedEmail,
        passwordHash,
        canonicalRole,
        false,
        verificationTokenHash,
        verificationTokenExpiresAt
      ]
    );

    const newUser = result.rows[0];

    // If organization provided for partner or university, associate or create
    if (organization_name && organization_name.trim()) {
      const orgType = canonicalRole === "university_admin" ? "university" : "hiring_partner";
      let orgRes = await pool.query(
        `SELECT id FROM organizations WHERE LOWER(name) = $1 LIMIT 1`,
        [organization_name.trim().toLowerCase()]
      );
      let orgId;
      if (orgRes.rows.length === 0) {
        const createOrgRes = await pool.query(
          `INSERT INTO organizations (name, organization_type, is_verified)
           VALUES ($1, $2, true) RETURNING id`,
          [organization_name.trim(), orgType]
        );
        orgId = createOrgRes.rows[0].id;
      } else {
        orgId = orgRes.rows[0].id;
      }

      await pool.query(
        `INSERT INTO organization_memberships (user_id, organization_id, role)
         VALUES ($1, $2, 'company_admin')
         ON CONFLICT DO NOTHING`,
        [newUser.id, orgId]
      );
    }

    // Generate 6-digit signup verification code
    const signupCode = Math.floor(100000 + Math.random() * 900000).toString();
    const signupCodeExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    const signupCodeHash = crypto.createHash("sha256").update(signupCode).digest("hex");

    await pool.query(
      `UPDATE users SET signup_code = $1, signup_code_expires_at = $2 WHERE id = $3`,
      [signupCodeHash, signupCodeExpiresAt, newUser.id]
    );

    // Send signup verification code via email
    try {
      await transporter.sendMail({
        from: `"MERIT-CORE" <${process.env.EMAIL_USER}>`,
        to: newUser.email,
        subject: "Your MERIT-CORE signup verification code",
        text: `Your verification code is ${signupCode}. It expires in 10 minutes.`,
        html: `
          <h2>MERIT-CORE Signup Code</h2>
          <p>Your verification code is <strong>${signupCode}</strong>.</p>
          <p>This code expires in 10 minutes.</p>
          <p>If you did not create this account, you can ignore this email.</p>
        `,
      });
    } catch (mailErr) {
      console.warn("Signup verification email not sent:", mailErr.message);
    }

    return res.status(201).json({
      success: true,
      requiresVerification: true,
      email: newUser.email,
      message: "A verification code has been sent to your email. Please enter it to complete signup.",
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error("Registration failed:", error);
    return res.status(500).json({ message: "Registration failed due to a server error." });
  }
});

// Verify signup code and complete registration
router.post("/verify-signup-code", async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ message: "Email and verification code are required." });
    }

    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.is_verified,
              u.signup_code, u.signup_code_expires_at,
              o.id AS organization_id, o.name AS organization_name
       FROM users u
       LEFT JOIN organization_memberships om ON u.id = om.user_id
       LEFT JOIN organizations o ON om.organization_id = o.id
       WHERE LOWER(u.email) = $1`,
      [email.trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ message: "Invalid email or verification code." });
    }

    if (!user.signup_code || !user.signup_code_expires_at) {
      return res.status(401).json({ message: "No verification code was sent. Please register again." });
    }

    if (new Date() > new Date(user.signup_code_expires_at)) {
      return res.status(401).json({ message: "Verification code has expired. Please register again." });
    }

    const codeHash = crypto.createHash("sha256").update(code).digest("hex");

    if (codeHash !== user.signup_code) {
      return res.status(401).json({ message: "Invalid verification code." });
    }

    // Clear the used code and mark user as verified
    await pool.query(
      `UPDATE users SET signup_code = NULL, signup_code_expires_at = NULL, is_verified = TRUE WHERE id = $1`,
      [user.id]
    );

    const token = jwt.sign(
      { sub: String(user.id), role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Account verified and created successfully.",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        is_verified: true,
        organization_id: user.organization_id,
        organization_name: user.organization_name
      }
    });
  } catch (error) {
    console.error("Verify signup code failed:", error.message);
    return res.status(500).json({ message: "Failed to verify signup code." });
  }
});

// Verify email address
router.get("/verify-email", async (req, res) => {
  try {
    const { token } = req.query;

    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).send("Invalid verification link.");
    }

    const verificationTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const result = await pool.query(
      `UPDATE users
       SET is_verified = TRUE,
           verification_token_hash = NULL,
           verification_token_expires_at = NULL,
           updated_at = NOW()
       WHERE verification_token_hash = $1
         AND verification_token_expires_at > NOW()
       RETURNING id, role`,
      [verificationTokenHash]
    );

    if (result.rows.length === 0) {
      return res
        .status(400)
        .send("This verification link is invalid, expired, or already used.");
    }

    return res
      .status(200)
      .send("Email verified successfully! You can now log in to MERIT-CORE.");
  } catch (error) {
    console.error("Email verification failed:", error.message);
    return res.status(500).send("Email verification failed due to a server error.");
  }
});

// Log in — Step 1: validate credentials, send verification code to email
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.role, u.is_verified,
              o.id AS organization_id, o.name AS organization_name
       FROM users u
       LEFT JOIN organization_memberships om ON u.id = om.user_id
       LEFT JOIN organizations o ON om.organization_id = o.id
       WHERE LOWER(u.email) = $1`,
      [email.trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // Auto-verify in development if not yet verified
    if (!user.is_verified && process.env.NODE_ENV !== "production") {
      await pool.query(`UPDATE users SET is_verified = TRUE WHERE id = $1`, [user.id]);
      user.is_verified = true;
    }

    if (!user.is_verified) {
      return res.status(403).json({
        message: "Please verify your email address before logging in."
      });
    }

    // Generate 6-digit verification code
    const loginCode = Math.floor(100000 + Math.random() * 900000).toString();
    const loginCodeExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Hash the code before storing
    const codeHash = crypto.createHash("sha256").update(loginCode).digest("hex");

    await pool.query(
      `UPDATE users SET login_code = $1, login_code_expires_at = $2 WHERE id = $3`,
      [codeHash, loginCodeExpiresAt, user.id]
    );

    // Send verification code via email
    try {
      await transporter.sendMail({
        from: `"MERIT-CORE" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: "Your MERIT-CORE sign-in verification code",
        text: `Your verification code is ${loginCode}. It expires in 10 minutes.`,
        html: `
          <h2>MERIT-CORE Sign-In Code</h2>
          <p>Your verification code is <strong>${loginCode}</strong>.</p>
          <p>This code expires in 10 minutes.</p>
          <p>If you did not request this, you can ignore this email.</p>
        `,
      });
    } catch (mailErr) {
      console.warn("Verification email not sent:", mailErr.message);
      // Still return success so the flow isn't broken by email issues in dev
    }

    return res.status(200).json({
      success: true,
      requiresVerification: true,
      email: user.email,
      message: "A verification code has been sent to your email.",
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Login failed due to a server error." });
  }
});

// Log in — Step 2: verify code and return JWT
router.post("/verify-login-code", async (req, res) => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      return res.status(400).json({ message: "Email and verification code are required." });
    }

    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.is_verified,
              u.login_code, u.login_code_expires_at,
              o.id AS organization_id, o.name AS organization_name
       FROM users u
       LEFT JOIN organization_memberships om ON u.id = om.user_id
       LEFT JOIN organizations o ON om.organization_id = o.id
       WHERE LOWER(u.email) = $1`,
      [email.trim().toLowerCase()]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ message: "Invalid email or verification code." });
    }

    if (!user.login_code || !user.login_code_expires_at) {
      return res.status(401).json({ message: "No verification code was sent. Please log in again." });
    }

    if (new Date() > new Date(user.login_code_expires_at)) {
      return res.status(401).json({ message: "Verification code has expired. Please log in again." });
    }

    const codeHash = crypto.createHash("sha256").update(code).digest("hex");

    if (codeHash !== user.login_code) {
      return res.status(401).json({ message: "Invalid verification code." });
    }

    // Clear the used code
    await pool.query(
      `UPDATE users SET login_code = NULL, login_code_expires_at = NULL WHERE id = $1`,
      [user.id]
    );

    const token = jwt.sign(
      { sub: String(user.id), role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        is_verified: user.is_verified,
        organization_id: user.organization_id,
        organization_name: user.organization_name
      }
    });
  } catch (error) {
    console.error("Verify login code failed:", error.message);
    return res.status(500).json({ message: "Failed to verify login code." });
  }
});

// Demo 1-Click Login for effortless testing of the 3 personas (development only)
router.post("/demo-login", async (req, res) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(404).json({ success: false, message: "Not found." });
  }

  try {
    const { role = "member" } = req.body;
    const targetRole = normalizeRole(role);

    // Map to seeded demo emails
    const demoEmailMap = {
      member: "kwame.mensah@meritcore.demo",
      hiring_partner: "talent@hubtel.com",
      university_admin: "verifications@knust.edu.gh",
      platform_admin: "admin@meritcore.org"
    };

    const targetEmail = demoEmailMap[targetRole] || demoEmailMap.member;

    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.is_verified,
              o.id AS organization_id, o.name AS organization_name
       FROM users u
       LEFT JOIN organization_memberships om ON u.id = om.user_id
       LEFT JOIN organizations o ON om.organization_id = o.id
       WHERE LOWER(u.email) = $1`,
      [targetEmail]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `Demo user for role ${targetRole} not found. Please run seed script.`
      });
    }

    const user = result.rows[0];

    const token = jwt.sign(
      { sub: String(user.id), role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: `Signed in as Demo ${user.full_name} (${user.role}).`,
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        is_verified: true,
        organization_id: user.organization_id,
        organization_name: user.organization_name
      }
    });
  } catch (error) {
    console.error("Demo login failed:", error);
    return res.status(500).json({ success: false, message: "Demo login failed." });
  }
});

// Google Authentication (Sign in & Sign up via verified Google ID token)
router.post("/google", async (req, res) => {
  try {
    const { token: idTokenInput, credential, role = "member", organization_name } = req.body;
    const idToken = idTokenInput || credential;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Google ID token is required."
      });
    }

    let payload;
    try {
      // Verify against Google, but never let a stalled outbound request hang
      // the sign-in forever (Google's cert lookup is a network round trip).
      const ticket = await Promise.race([
        googleClient.verifyIdToken({
          idToken,
          audience: process.env.GOOGLE_CLIENT_ID,
        }),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Google token verification timed out.")),
            15000
          )
        ),
      ]);
      payload = ticket.getPayload();
    } catch (verifyError) {
      console.error("Google ID token verification failed:", verifyError.message);
      return res.status(401).json({
        success: false,
        message: "Google ID token verification failed. The token is invalid or expired."
      });
    }

    if (!payload || !payload.email) {
      return res.status(400).json({
        success: false,
        message: "Google token did not provide an email address."
      });
    }

    if (!payload.email_verified) {
      return res.status(403).json({
        success: false,
        message: "Google email is not verified. Please verify your Google account before signing in."
      });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const fullName = payload.name && payload.name.trim()
      ? payload.name.trim()
      : (payload.given_name ? `${payload.given_name} ${payload.family_name || ""}`.trim() : normalizedEmail.split("@")[0]);
    const canonicalRole = normalizeRole(role);

    // Check if user already exists
    let userResult = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.is_verified,
              o.id AS organization_id, o.name AS organization_name
       FROM users u
       LEFT JOIN organization_memberships om ON u.id = om.user_id
       LEFT JOIN organizations o ON om.organization_id = o.id
       WHERE LOWER(u.email) = $1`,
      [normalizedEmail]
    );

    let user;
    if (userResult.rows.length > 0) {
      user = userResult.rows[0];
      // Ensure user is verified if signing in via Google
      if (!user.is_verified) {
        await pool.query(`UPDATE users SET is_verified = TRUE WHERE id = $1`, [user.id]);
        user.is_verified = true;
      }
    } else {
      // New user registration via Google
      const dummyPassword = crypto.randomBytes(24).toString("hex");
      const passwordHash = await bcrypt.hash(dummyPassword, 10);

      const insertResult = await pool.query(
        `INSERT INTO users (full_name, email, password_hash, role, is_verified)
         VALUES ($1, $2, $3, $4, TRUE)
         RETURNING id, full_name, email, role, is_verified, created_at`,
        [fullName, normalizedEmail, passwordHash, canonicalRole]
      );
      user = insertResult.rows[0];

      // Associate organization if provided for hiring partner or university
      let orgId = null;
      let orgName = organization_name ? organization_name.trim() : null;
      if (orgName) {
        const orgType = canonicalRole === "university_admin" ? "university" : "hiring_partner";
        const existingOrg = await pool.query(
          `SELECT id FROM organizations WHERE LOWER(name) = $1 LIMIT 1`,
          [orgName.toLowerCase()]
        );
        if (existingOrg.rows.length > 0) {
          orgId = existingOrg.rows[0].id;
        } else {
          const newOrg = await pool.query(
            `INSERT INTO organizations (name, organization_type, is_verified)
             VALUES ($1, $2, TRUE) RETURNING id`,
            [orgName, orgType]
          );
          orgId = newOrg.rows[0].id;
        }

        await pool.query(
          `INSERT INTO organization_memberships (user_id, organization_id, role)
           VALUES ($1, $2, 'company_admin')
           ON CONFLICT DO NOTHING`,
          [user.id, orgId]
        );
        user.organization_id = orgId;
        user.organization_name = orgName;
      }
    }

    const token = jwt.sign(
      { sub: String(user.id), role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: `Successfully authenticated via Google as ${user.full_name}.`,
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        is_verified: true,
        organization_id: user.organization_id || null,
        organization_name: user.organization_name || null
      }
    });
  } catch (error) {
    console.error("Google auth failed:", error);
    return res.status(500).json({ success: false, message: "Google authentication failed." });
  }
});

// Get currently authenticated user details
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.role, u.is_verified,
              o.id AS organization_id, o.name AS organization_name
       FROM users u
       LEFT JOIN organization_memberships om ON u.id = om.user_id
       LEFT JOIN organizations o ON om.organization_id = o.id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    return res.status(200).json({ success: true, user: result.rows[0] });
  } catch (error) {
    console.error("GET /auth/me error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch user profile." });
  }
});

module.exports = router;
