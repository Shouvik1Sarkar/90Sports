import mongoose from "mongoose";
import { USER_ROLES } from "../constants.js";
import { Post } from "../models/posts/post.models.js";
import { Sport } from "../models/sports/sport.models.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";

export const createPost = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.")
    }

    const { title, description, sport } = req.body;

    if (!title?.trim() || !sport) {
        throw new ApiError(400, "Title is required.")
    }

    const slug = sport.toLowerCase().replace(/\s+/g, "-")

    const findSport = await Sport.findOne({ slug, isActive: true });

    if (!findSport) {
        throw new ApiError(404, "Sport not found.")
    }

    const post = await Post.create({
        title,
        description,
        author: user._id,
        sport: findSport._id
    });
    if (!post) {
        throw new ApiError(401, "Failed to create Post.")
    }

    const value = await post.populate([
        { path: "author", select: "name" },
        { path: "sport", select: "name" },
    ])

    return res.status(201).json(new ApiResponse(201, value, "Post created"))


});

export const getSportPosts = asyncHandler(async (req, res) => {
    const filter = { isActive: true };

    if (req.query.sport) {
        const findSport = await Sport.findOne({
            slug: String(req.query.sport),
            isActive: true,
        });
        if (!findSport) throw new ApiError(404, "Sport not found.");
        filter.sport = findSport._id;
    }


    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;
    const total = await Post.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);


    const posts = await Post.find(filter)
        .sort({ createdAt: -1 })
        .populate("author", "name")
        .populate("sport", "name slug")
        .skip(skip)
        .limit(limit);

    return res.status(200).json(new ApiResponse(200, {
        posts, page,
        limit, total, totalPages
    }, "Posts fetched."));
});

// All the inactive posts of a sport

export const getSportPostsInactive = asyncHandler(async (req, res) => {
    const filter = { isActive: false };

    if (req.query.sport) {
        const findSport = await Sport.findOne({
            slug: String(req.query.sport),
            isActive: true,
        });
        if (!findSport) throw new ApiError(404, "Sport not found.");
        filter.sport = findSport._id;
    }



    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;
    const total = await Post.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    // const isAuthor = post.author.equals(req.user._id);
    const isSuperAdmin = req.user.role === USER_ROLES.SUPER_ADMIN;

    if (!isSuperAdmin) filter.author = req.user._id;

    const posts = await Post.find(filter)
        .sort({ createdAt: -1 })
        .populate("author", "name")
        .populate("sport", "name slug")
        .skip(skip)
        .limit(limit);

    return res.status(200).json(new ApiResponse(200, {
        posts, page,
        limit, total, totalPages
    }, "Posts fetched."));
});

export const getPostById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid post id.");
    }

    const post = await Post.findOne({ _id: id, isActive: true })
        .populate("author", "name")
        .populate("sport", "name slug");

    if (!post) throw new ApiError(404, "Post not found.");

    return res.status(200).json(new ApiResponse(200, post, "Post"));
});


export const activeInactivePost = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!id) {
        throw new ApiError(401, "Id is required.");
    }
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid post id.");
    }

    const post = await Post.findById(id);

    if (!post) {
        throw new ApiError(404, "Post not found")
    }

    const isAuthor = post.author.equals(req.user._id);
    const isSuperAdmin = req.user.role === USER_ROLES.SUPER_ADMIN;

    if (!isAuthor && !isSuperAdmin) {
        throw new ApiError(403, "You are not allowed.");
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
        throw new ApiError(400, "isActive must be true or false.");
    }

    post.isActive = isActive;

    await post.save();

    const message = post.isActive ? "post activated" : "Post de-activated."

    return res.status(200).json(new ApiResponse(200, post, message))

});

export const updateContent = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!id) {
        throw new ApiError(401, "Id is required.");
    }
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid post id.");
    }

    const post = await Post.findById(id);

    if (!post) {
        throw new ApiError(404, "Post not found")
    }

    const isAuthor = post.author.equals(req.user._id);
    const isSuperAdmin = req.user.role === USER_ROLES.SUPER_ADMIN;

    if (!isAuthor && !isSuperAdmin) {
        throw new ApiError(403, "You are not allowed to update.");
    }


    const { description } = req.body;
    if (!description) {
        throw new ApiError(400, "Content required.")
    }

    if (typeof description !== "string") {
        throw new ApiError(400, "Description is required.");
    }

    post.description = description;

    await post.save();

    return res.status(200).json(new ApiResponse(200, post, "Post updated."))


})

// export const getAllActivePosts = asyncHandler(async (req, res) => {
//     const filter = { isActive: true };

//     const posts = await Post.find(filter).sort({ createdAt: -1 });

//     return res.status(200).json(new ApiResponse(200, posts, "Posts fetched."));
// })
