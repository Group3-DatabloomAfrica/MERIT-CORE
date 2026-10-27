const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

// Require authentication for all assessment routes
router.use(authenticateToken);

// Role check: Only members (member / student / graduate) can take assessments
// (mirrors the role guard in memberSurvey.js).
router.use((req, res, next) => {
  if (
    req.user.role !== "member" &&
    req.user.role !== "student" &&
    req.user.role !== "graduate"
  ) {
    return res.status(403).json({
      success: false,
      message: "Only member accounts can access skill assessments.",
    });
  }
  next();
});

// ASSUMPTION: no verification-expiry policy exists in the repo or docs, so a
// verified skill is treated as valid for 6 months from the moment it is earned.
// Confirm/adjust this duration when a real policy is defined.
const VERIFICATION_VALIDITY_MONTHS = 6;

// Normalize question_set_id (accepts an array of ids or a single id) to an array
// of string ids.
function normalizeQuestionIds(questionSetId) {
  if (Array.isArray(questionSetId)) {
    return questionSetId.map((value) => String(value)).filter((value) => value.length > 0);
  }
  if (questionSetId !== undefined && questionSetId !== null && String(questionSetId).trim() !== "") {
    return [String(questionSetId).trim()];
  }
  return [];
}

// Normalize submitted_answers to a Map<questionId, selectedOptionId>.
// Accepts { "<question_id>": "<option_id>" } or
//         [ { question_id, selected_option_id } ].
function normalizeAnswers(submittedAnswers) {
  const map = new Map();
  if (Array.isArray(submittedAnswers)) {
    for (const item of submittedAnswers) {
      if (item && item.question_id !== undefined) {
        map.set(
          String(item.question_id),
          item.selected_option_id !== undefined && item.selected_option_id !== null
            ? String(item.selected_option_id)
            : null
        );
      }
    }
  } else if (submittedAnswers && typeof submittedAnswers === "object") {
    for (const [key, value] of Object.entries(submittedAnswers)) {
      map.set(String(key), value !== undefined && value !== null ? String(value) : null);
    }
  }
  return map;
}

/**
 * GET /api/assessments/question/:skill_id
 * Returns one random assessment question for the skill. correct_option_id is
 * never exposed to the client.
 */
router.get("/question/:skill_id", async (req, res) => {
  try {
    const skillId = req.params.skill_id;

    const result = await pool.query(
      `SELECT id, skill_id, level, scenario_text, answer_options, template_variables, created_at
         FROM skill_assessment_questions
        WHERE skill_id = $1
        ORDER BY RANDOM()
        LIMIT 1`,
      [skillId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No assessment question available for this skill yet.",
        question: null,
      });
    }

    const question = result.rows[0];

    // NOTE (follow-up): if template_variables is present, the values are NOT yet
    // substituted server-side. The raw template_variables are returned as-is;
    // template substitution is a follow-up task. correct_option_id is withheld.
    return res.status(200).json({
      success: true,
      question: {
        id: question.id,
        skill_id: question.skill_id,
        level: question.level,
        scenario_text: question.scenario_text,
        answer_options: question.answer_options,
        template_variables: question.template_variables,
      },
    });
  } catch (error) {
    console.error("GET /api/assessments/question/:skill_id error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while retrieving assessment question.",
    });
  }
});

/**
 * POST /api/assessments/submit
 * Grades submitted answers server-side against correct_option_id (the client's
 * "passed" value is never trusted). On success the member's claim is promoted
 * to tier='verified' with an expiry; on failure a result row is recorded.
 */
router.post("/submit", async (req, res) => {
  try {
    const { member_skill_id, question_set_id, submitted_answers } = req.body;

    if (!member_skill_id) {
      return res.status(400).json({
        success: false,
        message: "member_skill_id is required.",
      });
    }

    // Verify the claim exists and belongs to the logged-in member.
    const claimCheck = await pool.query(
      `SELECT id FROM member_skills WHERE id = $1 AND user_id = $2`,
      [member_skill_id, req.user.id]
    );

    if (claimCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Skill claim not found.",
      });
    }

    const questionIds = normalizeQuestionIds(question_set_id);
    if (questionIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "question_set_id is required.",
      });
    }

    const answers = normalizeAnswers(submitted_answers);
    if (answers.size === 0) {
      return res.status(400).json({
        success: false,
        message: "submitted_answers is required.",
      });
    }

    // Load the questions being graded (server-side source of truth).
    const questionsRes = await pool.query(
      `SELECT id, correct_option_id
         FROM skill_assessment_questions
        WHERE id = ANY($1::bigint[])`,
      [questionIds]
    );

    const gradedQuestions = questionsRes.rows;

    // Pass requires every requested question to exist and be answered correctly.
    let passed =
      gradedQuestions.length > 0 && gradedQuestions.length === questionIds.length;

    for (const question of gradedQuestions) {
      const submitted = answers.get(String(question.id));
      if (submitted === null || submitted === undefined || submitted !== String(question.correct_option_id)) {
        passed = false;
        break;
      }
    }

    // TODO (gap): no cooldown policy exists anywhere in the repo/docs, so
    // cooldown_until is left NULL on failure rather than inventing a duration.
    const cooldownUntil = null;

    const insertRes = await pool.query(
      `INSERT INTO member_assessment_results
         (member_skill_id, question_set_id, passed, attempted_at, cooldown_until)
       VALUES ($1, $2::jsonb, $3, NOW(), $4)
       RETURNING id, member_skill_id, question_set_id, passed, attempted_at, cooldown_until`,
      [member_skill_id, JSON.stringify(questionIds), passed, cooldownUntil]
    );

    if (passed) {
      await pool.query(
        `UPDATE member_skills
            SET tier = 'verified',
                expires_at = NOW() + ($1 || ' months')::interval,
                updated_at = NOW()
          WHERE id = $2 AND user_id = $3`,
        [String(VERIFICATION_VALIDITY_MONTHS), member_skill_id, req.user.id]
      );
    }

    // Return the claim's current state, surfacing the display label
    // (verification_label_override when set, otherwise generic "Verified").
    const claimRes = await pool.query(
      `SELECT
        ms.id,
        ms.user_id,
        ms.skill_id,
        s.name AS skill_name,
        s.category AS skill_category,
        s.is_physical_skill,
        s.verification_label_override,
        ms.tier,
        ms.evidence_url,
        ms.expires_at,
        CASE
          WHEN ms.tier = 'verified' THEN COALESCE(s.verification_label_override, 'Verified')
          ELSE 'Declared'
        END AS display_label
       FROM member_skills ms
       JOIN skills s ON ms.skill_id = s.id
       WHERE ms.id = $1 AND ms.user_id = $2`,
      [member_skill_id, req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: passed
        ? "Assessment passed — skill marked as verified."
        : "Assessment not passed.",
      passed,
      result: insertRes.rows[0],
      claim: claimRes.rows[0] || null,
    });
  } catch (error) {
    console.error("POST /api/assessments/submit error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error while grading assessment.",
    });
  }
});

module.exports = router;
