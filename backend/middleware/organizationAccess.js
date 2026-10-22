const pool = require("../db");

function requireOrganizationRole(...allowedRoles) {
    return async function organizationAccess(req, res, next) {
        const rawOrganizationId =
            req.params.organizationId ??
            req.body?.organization_id ??
            req.query?.organization_id;

        // Validate the organization ID without converting it to a Number.
        const organizationId = String(rawOrganizationId ?? "");

        if (
            rawOrganizationId === undefined ||
            rawOrganizationId === null ||
            !/^[1-9]\d*$/.test(organizationId)
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid organization ID is required."
            });
        }

        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Authentication is required."
            });
        }

        if (
            allowedRoles.length === 0 ||
            allowedRoles.some(
                role => !["employer", "company_admin"].includes(role)
            )
        ) {
            console.error(
                "Organization authorization misconfigured: invalid allowed roles."
            );

            return res.status(500).json({
                success: false,
                message: "Unable to verify organization permissions."
            });
        }

        try {
            const result = await pool.query(
                `SELECT role
                 FROM organization_memberships
                 WHERE user_id = $1
                   AND organization_id = $2`,
                [req.user.id, organizationId]
            );

            if (result.rows.length === 0) {
                return res.status(403).json({
                    success: false,
                    message:
                        "You do not have access to this organization."
                });
            }

            const membershipRole = result.rows[0].role;

            if (!allowedRoles.includes(membershipRole)) {
                return res.status(403).json({
                    success: false,
                    message:
                        "You do not have permission to perform this action."
                });
            }

            req.organizationId = organizationId;
            req.organizationMembership = {
                role: membershipRole
            };

            return next();
        } catch (error) {
            console.error(
                "Organization authorization failed:",
                error.message
            );

            return res.status(500).json({
                success: false,
                message:
                    "Unable to verify organization permissions."
            });
        }
    };
}

module.exports = requireOrganizationRole;