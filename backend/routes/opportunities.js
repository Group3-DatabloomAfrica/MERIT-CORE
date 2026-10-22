
const express = require("express");
const router = express.Router();

const pool = require("../db");
const authenticateToken = require("../middleware/authMiddleware");
const requireOrganizationRole = require("../middleware/organizationAccess");

const ALLOWED_ORGANIZATION_ROLES = ["employer", "company_admin"];

// Keep PostgreSQL BIGINT IDs as strings to avoid precision loss.
function isValidId(value) {
    return typeof value === "string" && /^[1-9]\d*$/.test(value);
}

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function isOptionalString(value) {
    return value === undefined || value === null || typeof value === "string";
}

/*
|--------------------------------------------------------------------------
| GET ALL OPPORTUNITIES — PUBLIC
|--------------------------------------------------------------------------
*/
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                op.id,
                op.title,
                op.description,
                op.opportunity_type,
                op.location,
                op.application_url,
                op.deadline,
                op.created_at,
                o.id AS organization_id,
                o.name AS organization,
                COALESCE(
                    JSON_AGG(
                        JSON_BUILD_OBJECT(
                            'skill_id', s.id,
                            'skill_name', s.name,
                            'required_level', os.required_level,
                            'is_mandatory', os.is_mandatory
                        )
                    ) FILTER (WHERE s.id IS NOT NULL), '[]'
                ) AS required_skills
            FROM opportunities op
            INNER JOIN organizations o
                ON op.organization_id = o.id
            LEFT JOIN opportunity_skills os ON op.id = os.opportunity_id
            LEFT JOIN skills s ON os.skill_id = s.id
            GROUP BY op.id, o.id
            ORDER BY op.created_at DESC
        `);

        return res.status(200).json(result.rows);
    } catch (error) {
        console.error("GET /opportunities error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch opportunities."
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET ONE OPPORTUNITY — PUBLIC
|--------------------------------------------------------------------------
*/
router.get("/:id", async (req, res) => {
    try {
        const id = req.params.id;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID."
            });
        }

        const result = await pool.query(
            `
                SELECT
                    op.id,
                    op.title,
                    op.description,
                    op.opportunity_type,
                    op.location,
                    op.application_url,
                    op.deadline,
                    op.created_at,
                    o.id AS organization_id,
                    o.name AS organization,
                    o.description AS organization_description,
                    o.website AS organization_website,
                    o.email AS organization_email,
                    COALESCE(
                        JSON_AGG(
                            JSON_BUILD_OBJECT(
                                'skill_id', s.id,
                                'skill_name', s.name,
                                'required_level', os.required_level,
                                'is_mandatory', os.is_mandatory
                            )
                        ) FILTER (WHERE s.id IS NOT NULL), '[]'
                    ) AS required_skills
                FROM opportunities op
                INNER JOIN organizations o
                    ON op.organization_id = o.id
                LEFT JOIN opportunity_skills os ON op.id = os.opportunity_id
                LEFT JOIN skills s ON os.skill_id = s.id
                WHERE op.id = $1
                GROUP BY op.id, o.id
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found."
            });
        }

        return res.status(200).json({
            success: true,
            opportunity: result.rows[0]
        });
    } catch (error) {
        console.error("GET /opportunities/:id error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch opportunity."
        });
    }
});

/*
|--------------------------------------------------------------------------
| CREATE OPPORTUNITY — AUTHENTICATED ORGANIZATION MEMBERS ONLY
|--------------------------------------------------------------------------
*/
router.post(
    "/",
    authenticateToken,
    requireOrganizationRole(...ALLOWED_ORGANIZATION_ROLES),
    async (req, res) => {
        try {
            const {
                title,
                description,
                opportunity_type,
                location,
                application_url,
                deadline
            } = req.body;

            if (
                !isNonEmptyString(title) ||
                !isNonEmptyString(description) ||
                !isNonEmptyString(opportunity_type)
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "organization_id, title, description, and opportunity_type are required."
                });
            }

            if (
                !isOptionalString(location) ||
                !isOptionalString(application_url)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Location and application_url must be strings."
                });
            }

            const organizationId = req.organizationId;

            const result = await pool.query(
                `
                    INSERT INTO opportunities (
                        organization_id,
                        title,
                        description,
                        opportunity_type,
                        location,
                        application_url,
                        deadline
                    )
                    VALUES ($1, $2, $3, $4, $5, $6, $7)
                    RETURNING *
                `,
                [
                    organizationId,
                    title.trim(),
                    description.trim(),
                    opportunity_type.trim(),
                    typeof location === "string" ? location.trim() || null : null,
                    typeof application_url === "string"
                        ? application_url.trim() || null
                        : null,
                    deadline || null
                ]
            );

            return res.status(201).json({
                success: true,
                message: "Opportunity created successfully.",
                opportunity: result.rows[0]
            });
        } catch (error) {
            console.error("POST /opportunities error:", error);

            if (error.code === "23503") {
                return res.status(400).json({
                    success: false,
                    message: "The selected organization does not exist."
                });
            }

            if (error.code === "22007" || error.code === "22P02") {
                return res.status(400).json({
                    success: false,
                    message: "One or more supplied values are invalid."
                });
            }

            return res.status(500).json({
                success: false,
                message: "Failed to create opportunity."
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| UPDATE OPPORTUNITY — AUTHENTICATED ORGANIZATION MEMBERS ONLY
|--------------------------------------------------------------------------
*/
router.put("/:id", authenticateToken, async (req, res) => {
    try {
        const id = req.params.id;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID."
            });
        }

        const {
            organization_id,
            title,
            description,
            opportunity_type,
            location,
            application_url,
            deadline
        } = req.body;

        if (
            organization_id === undefined ||
            organization_id === null ||
            !isValidId(String(organization_id)) ||
            !isNonEmptyString(title) ||
            !isNonEmptyString(description) ||
            !isNonEmptyString(opportunity_type)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "A valid organization_id, title, description, and opportunity_type are required."
            });
        }

        if (
            !isOptionalString(location) ||
            !isOptionalString(application_url)
        ) {
            return res.status(400).json({
                success: false,
                message: "Location and application_url must be strings."
            });
        }

        // Find the opportunity's current organization.
        const ownershipResult = await pool.query(
            `
                SELECT organization_id
                FROM opportunities
                WHERE id = $1
            `,
            [id]
        );

        if (ownershipResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Opportunity not found."
            });
        }

        const existingOrganizationId = String(
            ownershipResult.rows[0].organization_id
        );

        // An ordinary update must not transfer an opportunity
        // to another organization.
        if (String(organization_id) !== existingOrganizationId) {
            return res.status(400).json({
                success: false,
                message:
                    "Changing an opportunity's organization is not allowed."
            });
        }

        // Check membership and enforce it again in the UPDATE query.
        const membershipResult = await pool.query(
            `
                SELECT 1
                FROM organization_memberships
                WHERE user_id = $1
                  AND organization_id = $2
                  AND role = ANY($3::text[])
            `,
            [
                req.user.id,
                existingOrganizationId,
                ALLOWED_ORGANIZATION_ROLES
            ]
        );

        if (membershipResult.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message:
                    "You do not have permission to update this opportunity."
            });
        }

        const result = await pool.query(
            `
                UPDATE opportunities AS op
                SET
                    title = $1,
                    description = $2,
                    opportunity_type = $3,
                    location = $4,
                    application_url = $5,
                    deadline = $6
                WHERE op.id = $7
                  AND op.organization_id = $8
                  AND EXISTS (
                      SELECT 1
                      FROM organization_memberships AS om
                      WHERE om.user_id = $9
                        AND om.organization_id = op.organization_id
                        AND om.role = ANY($10::text[])
                  )
                RETURNING op.*
            `,
            [
                title.trim(),
                description.trim(),
                opportunity_type.trim(),
                typeof location === "string" ? location.trim() || null : null,
                typeof application_url === "string"
                    ? application_url.trim() || null
                    : null,
                deadline || null,
                id,
                existingOrganizationId,
                req.user.id,
                ALLOWED_ORGANIZATION_ROLES
            ]
        );

        if (result.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message:
                    "You no longer have permission to update this opportunity."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Opportunity updated successfully.",
            opportunity: result.rows[0]
        });
    } catch (error) {
        console.error("PUT /opportunities/:id error:", error);

        if (error.code === "23503") {
            return res.status(400).json({
                success: false,
                message: "The selected organization does not exist."
            });
        }

        if (error.code === "22007" || error.code === "22P02") {
            return res.status(400).json({
                success: false,
                message: "One or more supplied values are invalid."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update opportunity."
        });
    }
});

/*
|--------------------------------------------------------------------------
| DELETE OPPORTUNITY — AUTHENTICATED ORGANIZATION MEMBERS ONLY
|--------------------------------------------------------------------------
*/
router.delete("/:id", authenticateToken, async (req, res) => {
    try {
        const id = req.params.id;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid opportunity ID."
            });
        }

        // Delete only when the authenticated user has an allowed
        // membership in the organization that owns the opportunity.
        const result = await pool.query(
            `
                DELETE FROM opportunities AS op
                USING organization_memberships AS om
                WHERE op.id = $1
                  AND om.organization_id = op.organization_id
                  AND om.user_id = $2
                  AND om.role = ANY($3::text[])
                RETURNING op.id, op.title
            `,
            [id, req.user.id, ALLOWED_ORGANIZATION_ROLES]
        );

        if (result.rows.length === 0) {
            // Distinguish a missing opportunity from a permission denial.
            const existingResult = await pool.query(
                `
                    SELECT id
                    FROM opportunities
                    WHERE id = $1
                `,
                [id]
            );

            if (existingResult.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Opportunity not found."
                });
            }

            return res.status(403).json({
                success: false,
                message:
                    "You do not have permission to delete this opportunity."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Opportunity deleted successfully.",
            opportunity: result.rows[0]
        });
    } catch (error) {
        console.error("DELETE /opportunities/:id error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete opportunity."
        });
    }
});

module.exports = router;
