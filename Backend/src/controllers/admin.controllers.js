/**
 * listUsers
banUser / unbanUser
changeRole
 */

import { user_role_enum, USER_ROLES } from "../constants.js";
import { User } from "../models/user/user.models.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";

export const getAllUsers = asyncHandler(async (req, res) => {
    const user = req.user;
    if (!user || user.role == USER_ROLES.MEMBER) {
        throw new ApiError(403, "Access denied. Admins only.");
    }
    const users = await User.find().select("-password");
    res.status(200).json(new ApiResponse(200, users, "Users fetched successfully"));
});

export const banUnbanUser = asyncHandler(async (req, res) => {
    const user = req.user;
    if (!user || user.role == USER_ROLES.MEMBER) {
        throw new ApiError(403, "Access denied. Admins only.");
    }
    const { userId } = req.params;

    const targetUser = await User.findById(userId);

    if (!targetUser) {
        throw new ApiError(404, "User not found");
    }

    if (targetUser.role === USER_ROLES.SUPER_ADMIN) {
        throw new ApiError(403, "Cannot ban/unban a super admin");
    }

    targetUser.status = targetUser.status === "active" ? "banned" : "active";
    await targetUser.save({ validateBeforeSave: false });
    res.status(200).json(new ApiResponse(200, targetUser, `User ${targetUser.status} successfully`));


})

export const changeUserRole = asyncHandler(async (req, res) => {
    const user = req.user;
    if (!user || user.role == USER_ROLES.MEMBER) {
        throw new ApiError(403, "Access denied. Admins only.");
    }
    const { userId } = req.params;
    const { role } = req.body;

    const targetUser = await User.findById(userId);
    if (!targetUser) {
        throw new ApiError(404, "User not found");
    }

    if (targetUser.role === USER_ROLES.SUPER_ADMIN) {
        throw new ApiError(403, "Cannot change the role of a super admin");
    }
    console.log("Role: ", role);
    console.log("USER_ROLES: ", USER_ROLES);
    console.log("USER_ROLES: ", USER_ROLES[role]);
    if (!user_role_enum.includes(role)) {
        throw new ApiError(400, "Invalid role");
    }

    targetUser.role = role;
    await targetUser.save({ validateBeforeSave: false });
    res.status(200).json(new ApiResponse(200, targetUser, "User role changed successfully"));
});