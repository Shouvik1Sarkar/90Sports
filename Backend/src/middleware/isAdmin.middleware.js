import { USER_ROLES } from "../constants.js";

export const isAdmin = (req, res, next) => {
    const allowed = [USER_ROLES.ADMIN, USER_ROLES.SUPER_ADMIN];

    if (!allowed.includes(req.user?.role)) {
        throw new ApiError(403, "Access denied. Admins only.");
    }

    next();
};