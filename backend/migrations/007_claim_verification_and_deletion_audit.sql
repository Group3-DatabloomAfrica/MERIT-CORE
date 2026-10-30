-- =========================================
-- MERIT-CORE: Migration 007 — claim verification + deletion audit
-- =========================================
-- Adds the storage required by the v1 automated claim verification flow
-- (POST /api/skills/claim/:member_skill_id/verify) and an audit trail for
-- skill-claim deletions.
--
-- Historical/locked migrations: 003, 004, 005, 006 must NOT be edited.
--
-- NOTE: Added to runMigration.js's auto-run list.

-- 1. member_skills: verification verdicts + the member's own written explanation.
--    All columns are nullable: NULL means "not yet verified by this flow", so
--    existing rows are unaffected and a failed/uncertain verdict is still stored.
ALTER TABLE member_skills
    ADD COLUMN IF NOT EXISTS authenticity_status TEXT NULL
        CHECK (authenticity_status IN ('pass', 'fail', 'uncertain')),
    ADD COLUMN IF NOT EXISTS authenticity_reason TEXT NULL,
    ADD COLUMN IF NOT EXISTS competence_status TEXT NULL
        CHECK (competence_status IN ('pass', 'fail', 'uncertain')),
    ADD COLUMN IF NOT EXISTS competence_reason TEXT NULL,
    ADD COLUMN IF NOT EXISTS self_explanation TEXT NULL;

-- 2. deletion_audit_log — one row per deleted record. deleted_by_user_id is
--    nullable + ON DELETE SET NULL on purpose: the audit trail must survive the
--    deletion of the user who performed the deletion.
CREATE TABLE IF NOT EXISTS deletion_audit_log (
    id BIGSERIAL PRIMARY KEY,
    table_name VARCHAR(100) NOT NULL,
    record_id BIGINT NOT NULL,
    deleted_by_user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
    deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_deletion_audit_table_record
    ON deletion_audit_log(table_name, record_id);
