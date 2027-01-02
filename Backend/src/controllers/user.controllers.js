// getMe
// updateProfile (name, username, bio)
// updateAvatar
// deleteMyAccount
// getPublicProfile (by username)

import { User } from "../models/user/user.models.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";
import { deleteFromCloudinary, uploadToCloudinary } from "../utils/cloudinary.utils.js";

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

export const getPublicProfile = asyncHandler(async (req, res) => {
    const { username } = req.params;
    const user = await User.findOne({ username }).select("-password -refreshToken -role -status -createdAt -updatedAt");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const publicProfile = {
        name: user.name,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
    };
    res.status(200).json(new ApiResponse(200, publicProfile, "Public profile fetched successfully"));
});

export const getUserById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const user = await User.findById(id).select("-password -refreshToken -role -status -createdAt -updatedAt");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const publicProfile = {
        name: user.name,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
    };
    res.status(200).json(new ApiResponse(200, publicProfile, "Public profile fetched successfully"));
});

export const updateAvatar = asyncHandler(async (req, res) => {
    const user = req.user;
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (!req.file) {
        throw new ApiError(400, "Avatar is required");
    }

    const oldPublicId = user.avatarPublicId;

    // 1. upload the new image
    const result = await uploadToCloudinary(req.file.path, "avatars");

    // 2. save it; if saving fails, don't leave the upload behind
    try {
        user.avatar = result.secure_url;
        user.avatarPublicId = result.public_id;
        await user.save();
    } catch (error) {
        await deleteFromCloudinary(result.public_id).catch(() => { });
        throw error;
    }

    if (oldPublicId) {
        await deleteFromCloudinary(oldPublicId).catch((err) =>
            logger.error({ err }, "Could not delete old avatar")
        );
    }

    return res
        .status(200)
        .json(new ApiResponse(200, { avatar: user.avatar }, "Avatar updated."));
});

export const removeAvatar = asyncHandler(async (req, res) => {
    const user = req.user;
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (!user.avatarPublicId) {
        throw new ApiError(400, "No avatar to remove");
    }

    await deleteFromCloudinary(user.avatarPublicId).catch((err) =>
        logger.error({ err }, "Could not delete avatar")
    );

    user.avatar = undefined;
    user.avatarPublicId = undefined;
    await user.save();

    return res
        .status(200)
        .json(new ApiResponse(200, null, "Avatar removed."));
});
