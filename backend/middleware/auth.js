const jwt = require("jsonwebtoken");
const { error } = require("../utils/response");
const config = require("../config");
let permissionsMap = {};
try {
    permissionsMap = require("../services/permissions");
} catch (e) {
    // permissions service may not exist yet; fall back to empty map
    permissionsMap = {};
}

function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return error(res, "Authentication required", 401);
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, config.auth.jwtSecret);
        req.user = decoded;
        next();
    } catch (err) {
        return error(res, "Invalid or expired token", 401);
    }
}

// authorize accepts either an array of role names or permission strings (e.g. 'room_types.create')
function authorize(rolesOrPerms = []) {
    if (typeof rolesOrPerms === "string") rolesOrPerms = [rolesOrPerms];

    return (req, res, next) => {
        if (!req.user) {
            return error(res, "Authentication required", 401);
        }

        // If any provided value looks like a permission (contains a dot), treat list as permissions
        const hasPermissionItems = rolesOrPerms.some(r => typeof r === 'string' && r.includes('.'));

        if (!hasPermissionItems) {
            // Role-based check (existing behavior)
            if (rolesOrPerms.length && !rolesOrPerms.includes(req.user.role)) {
                return error(res, "Forbidden", 403);
            }
            return next();
        }

        // Permission-based check: gather user's permissions from the map
        const userRole = req.user.role;
        const userPerms = Array.isArray(permissionsMap[userRole]) ? permissionsMap[userRole] : [];

        const requiredPerms = rolesOrPerms.filter(r => r.includes('.'));
        const hasAll = requiredPerms.every(p => userPerms.includes(p));

        if (!hasAll) {
            return error(res, "Forbidden", 403);
        }

        return next();
    };
}

module.exports = {
    authenticate,
    authorize
};
