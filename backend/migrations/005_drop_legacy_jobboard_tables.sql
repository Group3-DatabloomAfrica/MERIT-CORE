-- Migration: 005_drop_legacy_jobboard_tables.sql
-- Description: Drop legacy job-board tables removed in the skill-verification pivot.
--              Tables are dropped child-first to respect the foreign-key chain
--              (all of them referenced opportunities(id)).
-- NOTE: Review before running. Do not apply against Neon/Render until approved.

DROP TABLE IF EXISTS opportunity_skills;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS saved_opportunities;
DROP TABLE IF EXISTS reminders;
DROP TABLE IF EXISTS opportunities;
