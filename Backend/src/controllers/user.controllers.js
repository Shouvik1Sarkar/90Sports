// getMe
// updateProfile (name, username, bio)
// updateAvatar
// deleteMyAccount
// getPublicProfile (by username)

import { User } from "../models/user/user.models.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";

export const getMe = asyncHandler(async (req, res) => {
    const user = req.user;
    console.log("User: ", user);
    res.status(200).json(new ApiResponse(200, user, "User fetched successfully"));
});

export const updateProfile = asyncHandler(async (req, res) => {
    const { name, username, bio } = req.body;
    const user = req.user;
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (name) user.name = name;
    if (username) user.username = username;
    if (bio) user.bio = bio;

    await user.save({ validateBeforeSave: false });
    res.status(200).json(new ApiResponse(200, user, "Profile updated successfully"));

});

export const deleteMyAccount = asyncHandler(async (req, res) => {
    const user = req.user;
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    await User.findByIdAndDelete(user._id);
    res.status(200).json(new ApiResponse(200, null, "Account deleted successfully"));
});

export const updateAvatar = asyncHandler(async (req, res) => {
    const user = req.user;
});
