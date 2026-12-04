const express = require("express");
const router = express.Router();
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

// GET all skills from standard catalog
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, slug, category, description FROM skills ORDER BY category, name`
    );
    return res.status(200).json({ success: true, skills: result.rows });
  } catch (error) {
    console.error("GET /skills error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch skills catalog." });
  }
});

// GET skills for a member with verified evidence
router.get("/member/:userId", authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;
    if (String(req.user.id) !== String(userId)) {
      return res.status(403).json({ success: false, message: "You can only view your own skills." });
    }
    const result = await pool.query(
      `SELECT
        ms.id,
        ms.user_id,
        ms.skill_id,
        s.name AS skill_name,
        s.category AS skill_category,
        ms.self_level,
        ms.verified_level,
        ms.evidence_url,
        ms.evidence_title,
        ms.evidence_type,
        ms.verification_status,
        ms.verifier_notes,
        ms.verified_at,
        o.name AS verified_by_org_name
       FROM member_skills ms
       JOIN skills s ON ms.skill_id = s.id
       LEFT JOIN organizations o ON ms.verified_by_org_id = o.id
       WHERE ms.user_id = $1
       ORDER BY ms.verification_status DESC, ms.self_level DESC`,
      [userId]
    );

    return res.status(200).json({ success: true, skills: result.rows });
  } catch (error) {
    console.error("GET /skills/member/:userId error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch member skills." });
  }
});

// ADD or UPDATE a member's skill + verifiable project evidence
router.post("/member", authenticateToken, async (req, res) => {
  const client = await pool.connect();
  try {
    const userId = req.user.id;
    const {
      skill_id,
      self_level,
      evidence_url,
      evidence_title,
      evidence_type = "github_repo",
      assign_org_id = null
    } = req.body;

    if (!skill_id || !self_level || self_level < 1 || self_level > 4) {
      client.release();
      return res.status(400).json({
        success: false,
        message: "Skill ID and proficiency level (1-4) are required."
      });
    }

    await client.query("BEGIN");

    // Insert or update member_skills
    const upsertRes = await client.query(
      `INSERT INTO member_skills
        (user_id, skill_id, self_level, evidence_url, evidence_title, evidence_type, verification_status, verified_by_org_id)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7)
       ON CONFLICT (user_id, skill_id) DO UPDATE SET
         self_level = EXCLUDED.self_level,
         evidence_url = EXCLUDED.evidence_url,
         evidence_title = EXCLUDED.evidence_title,
         evidence_type = EXCLUDED.evidence_type,
         verification_status = 'pending',
         verified_by_org_id = COALESCE(EXCLUDED.verified_by_org_id, member_skills.verified_by_org_id),
         updated_at = NOW()
       RETURNING id, user_id, skill_id, self_level, evidence_url, evidence_title, verification_status`,
      [userId, skill_id, self_level, evidence_url || null, evidence_title || null, evidence_type, assign_org_id || null]
    );

    const memberSkill = upsertRes.rows[0];

    // Enqueue verification request for university/training provider review
    if (evidence_url) {
      await client.query(
        `INSERT INTO skill_verifications (member_skill_id, assigned_org_id, status)
         VALUES ($1, $2, 'pending')
         ON CONFLICT DO NOTHING`,
        [memberSkill.id, assign_org_id || null]
      );
    }

    await client.query("COMMIT");
    client.release();

    return res.status(201).json({
      success: true,
      message: "Skill and evidence submitted for verification.",
      skill: memberSkill
    });
  } catch (error) {
    try {
      if (client) await client.query("ROLLBACK");
    } catch {}
    if (client) client.release();
    console.error("POST /skills/member error:", error);
    return res.status(500).json({ success: false, message: "Failed to record skill." });
  }
});

// DELETE a member's skill
router.delete("/member/:skillId", authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const skillId = req.params.skillId;

    await pool.query(
      `DELETE FROM member_skills WHERE user_id = $1 AND (id = $2 OR skill_id = $2)`,
      [userId, skillId]
    );

    return res.status(200).json({ success: true, message: "Skill removed." });
  } catch (error) {
    console.error("DELETE /skills/member/:skillId error:", error);
    return res.status(500).json({ success: false, message: "Failed to remove skill." });
  }
});

// ---------------------------------------------------------------------------
// Phase 1 skill claims (declared tier -> verification via assessment)
// ---------------------------------------------------------------------------

// Member-only guard (mirrors the role check in memberSurvey.js).
function requireMember(req, res, next) {
  if (
    req.user.role !== "member" &&
    req.user.role !== "student" &&
    req.user.role !== "graduate"
  ) {
    return res.status(403).json({
      success: false,
      message: "Only member accounts can manage skill claims.",
    });
  }
  next();
}

// Basic URL format check (plain text URL only — no upload logic).
function isValidUrl(value) {
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// v1 automated verification (Gemini). Deliberately simple: fetch the evidence
// URL as plain text, strip tags with a regex, ask two independent questions.
// No crawling, no readability parsing, no extra dependencies (global fetch).
// ---------------------------------------------------------------------------
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const EVIDENCE_FETCH_TIMEOUT_MS = 10000;
const GEMINI_TIMEOUT_MS = 120000;
const EVIDENCE_MAX_CHARS = 8000;

const VERIFICATION_PROMPT = `You are assessing a skill verification submission for the skill: {skill_name}.

Evidence content (fetched from a URL the person provided):
{fetched_text}

Person's own written explanation:
{self_explanation}

Answer two SEPARATE, independent questions. Do not blend them into one score.

1. AUTHENTICITY: Is there a reasonable basis to believe this evidence is genuinely this person's own work/experience — not generic, not obviously copied, not attributable to someone else? Answer strictly: pass, fail, or uncertain.

2. COMPETENCE: Based only on the evidence content, does it demonstrate real practical ability in {skill_name}, not just knowledge or description of it? Answer strictly: pass, fail, or uncertain.

Return ONLY valid JSON in this exact shape:
{"authenticity": "pass|fail|uncertain", "authenticity_reason": "one sentence", "competence": "pass|fail|uncertain", "competence_reason": "one sentence"}`;

// Plain text only: drop script/style bodies, then every remaining tag.
function htmlToPlainText(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normaliseVerdict(value) {
  const verdict = String(value || "").trim().toLowerCase();
  return verdict === "pass" || verdict === "fail" || verdict === "uncertain"
    ? verdict
    : "uncertain";
}

// Gemini sometimes wraps JSON in ```json fences — fall back to the first object.
function parseVerdictJson(raw) {
  const text = String(raw || "");
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("Gemini response contained no JSON object.");
    }
    return JSON.parse(match[0]);
  }
}

// Server-side fetch of the evidence URL, reduced to truncated plain text.
async function fetchEvidenceText(evidenceUrl) {
  const response = await fetch(evidenceUrl, {
    signal: AbortSignal.timeout(EVIDENCE_FETCH_TIMEOUT_MS),
    headers: { "User-Agent": "MERIT-CORE-Verifier/1.0" },
  });

  if (!response.ok) {
    throw new Error(`evidence_url returned HTTP ${response.status}`);
  }

  const rawBody = await response.text();
  const stripped = htmlToPlainText(rawBody).slice(0, EVIDENCE_MAX_CHARS);
  return stripped;
}

// Two independent verdicts from Gemini. Throws on any API/parse failure.
async function assessClaimWithGemini(skillName, fetchedText, explanation) {
  const prompt = VERIFICATION_PROMPT
    .replace(/\{skill_name\}/g, skillName)
    .replace("{fetched_text}", fetchedText)
    .replace("{self_explanation}", explanation);

  const response = await fetch(`${GEMINI_ENDPOINT}?key=${process.env.GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = payload && payload.error ? payload.error.message : `HTTP ${response.status}`;
    throw new Error(`Gemini request failed: ${detail}`);
  }

  const candidate =
    payload &&
    Array.isArray(payload.candidates) &&
    payload.candidates[0] &&
    payload.candidates[0].content &&
    Array.isArray(payload.candidates[0].content.parts) &&
    payload.candidates[0].content.parts[0]
      ? payload.candidates[0].content.parts[0].text
      : null;

  if (!candidate) {
    throw new Error("Gemini response contained no candidate text.");
  }

  const parsed = parseVerdictJson(candidate);

  return {
    authenticity: normaliseVerdict(parsed.authenticity),
    authenticity_reason: String(parsed.authenticity_reason || "").trim() || null,
    competence: normaliseVerdict(parsed.competence),
    competence_reason: String(parsed.competence_reason || "").trim() || null,
  };
}

// CLAIM a skill (declared tier). tier is never client-settable here — it only
// becomes 'verified' through assessment grading (see routes/assessments.js).
router.post("/claim", authenticateToken, requireMember, async (req, res) => {
  try {
    const userId = req.user.id;
    const { skill_id, evidence_url } = req.body;

    if (!skill_id) {
      return res.status(400).json({
        success: false,
        message: "skill_id is required.",
      });
    }

    const trimmedEvidence =
      evidence_url !== undefined && evidence_url !== null && String(evidence_url).trim() !== ""
        ? String(evidence_url).trim()
        : null;

    if (trimmedEvidence && !isValidUrl(trimmedEvidence)) {
      return res.status(400).json({
        success: false,
        message: "evidence_url must be a valid http(s) URL.",
      });
    }

    const result = await pool.query(
      `INSERT INTO member_skills (user_id, skill_id, evidence_url, tier)
       VALUES ($1, $2, $3, 'declared')
       ON CONFLICT (user_id, skill_id) DO NOTHING
       RETURNING id, user_id, skill_id, evidence_url, tier, expires_at, created_at`,
      [userId, skill_id, trimmedEvidence]
    );

    if (result.rows.length === 0) {
      return res.status(409).json({
        success: false,
        message: "You have already claimed this skill. Update the existing claim instead.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Skill claimed successfully.",
      claim: result.rows[0],
    });
  } catch (error) {
    console.error("POST /skills/claim error:", error);
    if (error.code === "23503") {
      return res.status(400).json({ success: false, message: "Unknown skill_id." });
    }
    return res.status(500).json({ success: false, message: "Failed to record skill claim." });
  }
});

// LIST the logged-in member's claims, joined with skill catalog metadata.
router.get("/my-claims", authenticateToken, requireMember, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        ms.id,
        ms.user_id,
        ms.skill_id,
        s.name AS skill_name,
        s.category AS skill_category,
        s.is_physical_skill,
        s.verification_label_override,
        ms.tier,
        ms.self_level,
        ms.evidence_url,
        ms.expires_at,
        ms.created_at,
        ms.updated_at,
        CASE
          WHEN ms.tier = 'verified' THEN COALESCE(s.verification_label_override, 'Verified')
          ELSE 'Declared'
        END AS display_label
       FROM member_skills ms
       JOIN skills s ON ms.skill_id = s.id
       WHERE ms.user_id = $1
       ORDER BY ms.tier DESC, s.category, s.name`,
      [req.user.id]
    );

    return res.status(200).json({ success: true, claims: result.rows });
  } catch (error) {
    console.error("GET /skills/my-claims error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch skill claims." });
  }
});

// UPDATE evidence on an owned claim. Only evidence_url is mutable here — tier
// changes are exclusively driven by assessment grading.
router.patch("/claim/:member_skill_id", authenticateToken, requireMember, async (req, res) => {
  try {
    const userId = req.user.id;
    const claimId = req.params.member_skill_id;

    if (Object.prototype.hasOwnProperty.call(req.body, "tier")) {
      return res.status(400).json({
        success: false,
        message: "tier cannot be set directly; it is assigned through skill assessment.",
      });
    }

    const { evidence_url } = req.body;

    if (evidence_url === undefined) {
      return res.status(400).json({
        success: false,
        message: "evidence_url is required.",
      });
    }

    const trimmedEvidence =
      evidence_url !== null && String(evidence_url).trim() !== ""
        ? String(evidence_url).trim()
        : null;

    if (trimmedEvidence && !isValidUrl(trimmedEvidence)) {
      return res.status(400).json({
        success: false,
        message: "evidence_url must be a valid http(s) URL.",
      });
    }

    const result = await pool.query(
      `UPDATE member_skills
          SET evidence_url = $1, updated_at = NOW()
        WHERE id = $2 AND user_id = $3
        RETURNING id, user_id, skill_id, evidence_url, tier, expires_at, updated_at`,
      [trimmedEvidence, claimId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill claim not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill claim updated.",
      claim: result.rows[0],
    });
  } catch (error) {
    console.error("PATCH /skills/claim/:member_skill_id error:", error);
    return res.status(500).json({ success: false, message: "Failed to update skill claim." });
  }
});

// VERIFY a claim's evidence with Gemini: two independent verdicts
// (authenticity + competence). tier becomes 'verified' only when BOTH pass.
router.post("/claim/:member_skill_id/verify", authenticateToken, requireMember, async (req, res) => {
  const userId = req.user.id;
  const claimId = req.params.member_skill_id;

  try {
    const claimResult = await pool.query(
      `SELECT ms.id, ms.evidence_url, ms.tier, s.name AS skill_name
         FROM member_skills ms
         JOIN skills s ON ms.skill_id = s.id
        WHERE ms.id = $1 AND ms.user_id = $2`,
      [claimId, userId]
    );

    if (claimResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill claim not found.",
      });
    }

    const claim = claimResult.rows[0];

    const { self_explanation } = req.body;
    const explanation =
      self_explanation === undefined || self_explanation === null
        ? ""
        : String(self_explanation).trim();

    if (!explanation) {
      return res.status(400).json({
        success: false,
        message: "self_explanation is required.",
      });
    }

    if (!claim.evidence_url) {
      return res.status(400).json({
        success: false,
        message: "This claim has no evidence_url to verify.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "GEMINI_API_KEY is not configured on the server.",
      });
    }

    let fetchedText;
    try {
      fetchedText = await fetchEvidenceText(claim.evidence_url);
    } catch (fetchError) {
      console.error(
        "POST /skills/claim/:member_skill_id/verify evidence fetch error:",
        fetchError.message
      );
      return res.status(502).json({
        success: false,
        message: "Could not fetch readable text from evidence_url.",
      });
    }

    if (!fetchedText) {
      return res.status(422).json({
        success: false,
        message: "evidence_url returned no readable text.",
      });
    }

    let verdict;
    try {
      verdict = await assessClaimWithGemini(claim.skill_name, fetchedText, explanation);
    } catch (aiError) {
      console.error(
        "POST /skills/claim/:member_skill_id/verify Gemini error:",
        aiError.message
      );
      return res.status(502).json({
        success: false,
        message: "Verification service failed. The claim was left unchanged.",
      });
    }

    const tier =
      verdict.authenticity === "pass" && verdict.competence === "pass"
        ? "verified"
        : "declared";

    const updateResult = await pool.query(
      `UPDATE member_skills
          SET authenticity_status = $1,
              authenticity_reason = $2,
              competence_status = $3,
              competence_reason = $4,
              self_explanation = $5,
              tier = $6,
              updated_at = NOW()
        WHERE id = $7 AND user_id = $8
        RETURNING id, skill_id, tier, updated_at`,
      [
        verdict.authenticity,
        verdict.authenticity_reason,
        verdict.competence,
        verdict.competence_reason,
        explanation,
        tier,
        claimId,
        userId,
      ]
    );

    if (updateResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill claim not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: tier === "verified" ? "Claim verified." : "Claim remains declared.",
      verification: {
        claim_id: updateResult.rows[0].id,
        skill_name: claim.skill_name,
        authenticity_status: verdict.authenticity,
        authenticity_reason: verdict.authenticity_reason,
        competence_status: verdict.competence,
        competence_reason: verdict.competence_reason,
      },
      tier: updateResult.rows[0].tier,
    });
  } catch (error) {
    // Non-numeric :member_skill_id never matches a row.
    if (error.code === "22P02") {
      return res.status(404).json({
        success: false,
        message: "Skill claim not found.",
      });
    }
    console.error("POST /skills/claim/:member_skill_id/verify error:", error);
    return res.status(500).json({ success: false, message: "Failed to verify skill claim." });
  }
});

// DELETE a member's skill claim (ownership-enforced). Member can remove any
// of their own claims regardless of tier (declared or verified).
router.delete("/claim/:member_skill_id", authenticateToken, requireMember, async (req, res) => {
  try {
    const userId = req.user.id;
    const claimId = req.params.member_skill_id;

    // Single round-trip: delete the owned row and audit it atomically.
    const result = await pool.query(
      `WITH deleted AS (
         DELETE FROM member_skills
          WHERE id = $1 AND user_id = $2
          RETURNING id
       )
       INSERT INTO deletion_audit_log (table_name, record_id, deleted_by_user_id)
       SELECT 'member_skills', id, $2 FROM deleted
       RETURNING record_id`,
      [claimId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill claim not found or not owned by you."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Skill claim removed."
    });
  } catch (error) {
    console.error("DELETE /skills/claim/:member_skill_id error:", error);
    return res.status(500).json({ success: false, message: "Failed to remove skill claim." });
  }
});

module.exports = router;
