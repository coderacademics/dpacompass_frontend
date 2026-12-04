// Current static role IDs from the existing backend.
// These are not dynamic RBAC permissions yet.

export const ROLES = {
    ADMIN: 1,
    AUDITOR: 2,
    AUDITEE: 3,
};

export const ROLE_NAMES = {
    [ROLES.ADMIN]: "Admin",
    [ROLES.AUDITOR]: "Auditor",
    [ROLES.AUDITEE]: "Auditee",
};