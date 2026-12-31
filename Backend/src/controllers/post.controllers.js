import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";

export const createPost = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError("User not logged in.")
    }

    const { title, description } = req.body;

    if (!title) {
        throw new ApiError(400, "Title is required.")
    }



})
export const getPosts = asyncHandler(async (req, res) => {

})
export const getPostById = asyncHandler(async (req, res) => {

})