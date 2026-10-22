
BEGIN;

CREATE TABLE IF NOT EXISTS organization_memberships (
    id BIGSERIAL PRIMARY KEY,

    organization_id BIGINT NOT NULL
        REFERENCES organizations(id)
        ON DELETE CASCADE,

    user_id BIGINT NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    role VARCHAR(30) NOT NULL
        CHECK (role IN ('employer', 'company_admin')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT organization_memberships_user_org_unique
        UNIQUE (organization_id, user_id)
);

CREATE INDEX IF NOT EXISTS
    idx_organization_memberships_user_id
    ON organization_memberships(user_id);

CREATE INDEX IF NOT EXISTS
    idx_organization_memberships_organization_id
    ON organization_memberships(organization_id);

COMMIT;
