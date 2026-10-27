-- =========================================
-- MERIT-CORE: Migration 006 — Phase 1 scope alignment
-- =========================================
-- Aligns the schema with the Phase 1 scope: automated skill assessment and the
-- skill passport. The human-verification workflow (routes/verifications.js) has
-- been removed from the application in this phase.
--
-- Historical/locked migrations: 003, 004, 005 must NOT be edited.
--
-- TODO (deferred cleanup — do NOT run yet): the `skill_verifications` table is
-- no longer used by the application; it must be dropped in a future cleanup
-- migration. It is intentionally left in place for now.
--
-- NOTE: This file is not yet added to runMigration.js. Do not auto-run it until
-- it has been reviewed.

-- 1. skills: physical-skill flag + verification label override
ALTER TABLE skills
    ADD COLUMN IF NOT EXISTS is_physical_skill BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS verification_label_override TEXT NULL;

-- 2. hiring_partner_registrations: extended company profile fields
ALTER TABLE hiring_partner_registrations
    ADD COLUMN IF NOT EXISTS industry VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS company_size VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS contact_title VARCHAR(255) NULL;

-- 3. member_skills: assessment tier + expiry
ALTER TABLE member_skills
    ADD COLUMN IF NOT EXISTS tier VARCHAR(20) NOT NULL DEFAULT 'declared'
        CHECK (tier IN ('declared', 'verified')),
    ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NULL;

-- DEPRECATED (pending future cleanup migration — do NOT drop yet):
--   member_skills.verified_by_org_id  — used only by the removed human-verification workflow
--   member_skills.verifier_notes      — used only by the removed human-verification workflow
-- These columns are left in place, unused, following the deferred-removal pattern.

CREATE INDEX IF NOT EXISTS idx_member_skills_tier ON member_skills(tier);

-- 4. presignup_survey_responses
CREATE TABLE IF NOT EXISTS presignup_survey_responses (
    id BIGSERIAL PRIMARY KEY,
    anonymous_session_id TEXT NOT NULL,
    status VARCHAR(50) NOT NULL,
    challenge VARCHAR(50) NOT NULL,
    referral_source TEXT NULL,
    converted_member_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_presignup_survey_session
    ON presignup_survey_responses(anonymous_session_id);

CREATE INDEX IF NOT EXISTS idx_presignup_survey_converted
    ON presignup_survey_responses(converted_member_id);

-- 5. skill_assessment_questions
CREATE TABLE IF NOT EXISTS skill_assessment_questions (
    id BIGSERIAL PRIMARY KEY,
    skill_id BIGINT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    level INT NOT NULL CHECK (level BETWEEN 1 AND 4),
    scenario_text TEXT NOT NULL,
    answer_options JSONB NOT NULL,
    correct_option_id TEXT NOT NULL,
    template_variables JSONB NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessment_questions_skill
    ON skill_assessment_questions(skill_id);

CREATE INDEX IF NOT EXISTS idx_assessment_questions_skill_level
    ON skill_assessment_questions(skill_id, level);

-- 6. member_assessment_results
CREATE TABLE IF NOT EXISTS member_assessment_results (
    id BIGSERIAL PRIMARY KEY,
    member_skill_id BIGINT NOT NULL REFERENCES member_skills(id) ON DELETE CASCADE,
    question_set_id JSONB NOT NULL,
    passed BOOLEAN NOT NULL,
    attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    cooldown_until TIMESTAMPTZ NULL
);

CREATE INDEX IF NOT EXISTS idx_assessment_results_member_skill
    ON member_assessment_results(member_skill_id);

-- 7. role_archetypes
CREATE TABLE IF NOT EXISTS role_archetypes (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    track VARCHAR(100) NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. role_archetype_requirements
CREATE TABLE IF NOT EXISTS role_archetype_requirements (
    id BIGSERIAL PRIMARY KEY,
    role_archetype_id BIGINT NOT NULL REFERENCES role_archetypes(id) ON DELETE CASCADE,
    skill_id BIGINT NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    required_level INT NOT NULL CHECK (required_level BETWEEN 1 AND 4)
);

CREATE INDEX IF NOT EXISTS idx_role_archetype_reqs_archetype
    ON role_archetype_requirements(role_archetype_id);

CREATE INDEX IF NOT EXISTS idx_role_archetype_reqs_skill
    ON role_archetype_requirements(skill_id);

-- 9. consent_settings
CREATE TABLE IF NOT EXISTS consent_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    data_sharing_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. skill_passport_settings
CREATE TABLE IF NOT EXISTS skill_passport_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    public_slug VARCHAR(100) NOT NULL UNIQUE,
    visible_skill_ids JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skill_passport_user
    ON skill_passport_settings(user_id);
