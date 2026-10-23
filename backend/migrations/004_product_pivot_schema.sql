-- Migration: 004_product_pivot_schema.sql
-- Description: Groundwork tables for product pivot (member surveys, hiring partner registrations, contact messages)

-- 1. Member Surveys Table
CREATE TABLE IF NOT EXISTS member_surveys (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    age INTEGER NULL,
    email VARCHAR(255) NOT NULL,
    location VARCHAR(255) NULL,
    student_or_graduate VARCHAR(50) NOT NULL CHECK (student_or_graduate IN ('student', 'graduate')),
    skillset TEXT NOT NULL,
    skillset_other TEXT NULL,
    qualification VARCHAR(100) NOT NULL,
    program_field VARCHAR(255) NOT NULL,
    about_yourself TEXT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_member_surveys_user_id ON member_surveys(user_id);

-- 2. Hiring Partner Registrations Table
CREATE TABLE IF NOT EXISTS hiring_partner_registrations (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    registrant_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    location VARCHAR(255) NULL,
    website VARCHAR(255) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hiring_partner_registrations_user_id ON hiring_partner_registrations(user_id);

-- 3. Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at);
