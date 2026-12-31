import mongoose from "mongoose";
import asyncHandler from "../utils/AsyncHandler.utils.js";
import ApiError from "../utils/ApiError.utils.js";
import { Post } from "../models/posts/post.models.js";
import { Comment } from "../models/posts/comments.models.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import { USER_ROLES } from "../constants.js";

export const createComment = asyncHandler(async (req, res) => {
    const user = req.user;
    const { post_id, parent_comment_id } = req.params;

    if (!mongoose.isValidObjectId(post_id)) {
        throw new ApiError(400, "Invalid post id.")
    }

    const post = await Post.findOne({
        _id: post_id,
        isActive: true
    });

    if (!post) {
        throw new ApiError(404, "Post not found.")
    }


    let parent_comment;
    if (parent_comment_id) {
        if (!mongoose.isValidObjectId(parent_comment_id)) {
            throw new ApiError(400, "Invalid parent comment id.")
        }

        parent_comment = await Comment.findOne({
            _id: parent_comment_id,
            post: post._id,
            isDeleted: false
        });
        if (!parent_comment) throw new ApiError(404, "Parent comment not found.");
    }


    const { content } = req.body;
    if (!content?.trim()) {
        throw new ApiError(400, "Comment required.")
    }

    const create_comment = await Comment.create({
        post: post?._id,
        parent: parent_comment?._id ?? null,
        author: user._id,
        content
    })

    if (!create_comment) {
        throw new ApiError(400, "Failed to create comment.")
    };

    await Post.updateOne({ _id: post._id }, { $inc: { commentCount: 1 } });
    if (parent_comment) {
        await Comment.updateOne({ _id: parent_comment._id }, { $inc: { replyCount: 1 } });
    }

    return res.status(201).json(new ApiResponse(201, create_comment, "Comment created."))
})

// Add pagionation
const hideDeleted = (c) =>
    c.isDeleted ? { ...c, content: "[deleted]", author: null } : c;

export const getAllComments = asyncHandler(async (req, res) => {
    const { post_id } = req.params;
    if (!mongoose.isValidObjectId(post_id)) throw new ApiError(400, "Invalid post id.");

    const post = await Post.findOne({ _id: post_id, isActive: true });
    if (!post) throw new ApiError(404, "Post not found.");

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const filter = {
        post: post._id,
        parent: null,
        $or: [
            { isDeleted: false },
            { replyCount: { $gt: 0 } },
        ],
    };


    const comments = await Comment.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("author", "name")
        .lean();

    const total = await Comment.countDocuments(filter);

    return res.status(200).json(new ApiResponse(200, {
        comments: comments.map(hideDeleted),
        page, limit, total,
        totalPages: Math.ceil(total / limit),
    }, "Comments fetched."));

})


export const getAllReplyComments = asyncHandler(async (req, res) => {
    const { post_id, parent_comment_id } = req.params;
    if (!mongoose.isValidObjectId(post_id)) throw new ApiError(400, "Invalid post id.");
    if (!mongoose.isValidObjectId(parent_comment_id)) throw new ApiError(400, "Invalid comment id.");

    const post = await Post.findOne({ _id: post_id, isActive: true });
    if (!post) throw new ApiError(404, "Post not found.");

    const parent_comment = await Comment.findOne({ _id: parent_comment_id, post: post._id });
    if (!parent_comment) throw new ApiError(404, "Parent comment not found.");

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const filter = {
        post: post._id,
        parent: parent_comment._id,

        $or: [
            { isDeleted: false },
            { replyCount: { $gt: 0 } },
        ],
    }


    const comments = await Comment.find(filter)
        .sort({ createdAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("author", "name")
        .lean();

    const total = await Comment.countDocuments(filter);

    return res.status(200).json(new ApiResponse(200, {
        comments: comments.map(hideDeleted),
        page, limit, total,
        totalPages: Math.ceil(total / limit),
    }, "Comments fetched."));

})

export const deleteComment = asyncHandler(async (req, res) => {
    const user = req.user;
    const { comment_id, post_id } = req.params;

    if (!mongoose.isValidObjectId(comment_id)) {
        throw new ApiError(400, "Ivalid id");
    }
    if (!mongoose.isValidObjectId(post_id)) {
        throw new ApiError(400, "Ivalid post id");
    }
    const post = await Post.findOne({
        _id: post_id,
        isActive: true
    });
    if (!post) {
        throw new ApiError(404, "Post not found.")
    }

    const comment = await Comment.findOne({
        _id: comment_id,

        post: post_id,
        isDeleted: false,
    });

    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }
    if (!comment.author.equals(user._id) && user.role != USER_ROLES.ADMIN && user.role != USER_ROLES.SUPER_ADMIN) {
        throw new ApiError(403, "You are not allwed to delete comment")
    }


    comment.isDeleted = true;
    await comment.save();


    await Post.updateOne({ _id: post._id }, { $inc: { commentCount: -1 } });

    // walk up while a comment has just disappeared from its list
    let current = comment;
    while (current?.parent && current.isDeleted && current.replyCount === 0) {
        current = await Comment.findByIdAndUpdate(
            current.parent,
            { $inc: { replyCount: -1 } },
            { new: true }
        );
    }


    return res.status(200).json(new ApiResponse(200, null, "Comment deleted."))
});

export const editComment = asyncHandler(async (req, res) => {
    const user = req.user;
    const { comment_id, post_id } = req.params;

    if (!mongoose.isValidObjectId(comment_id)) {
        throw new ApiError(400, "Ivalid id");
    }
    if (!mongoose.isValidObjectId(post_id)) {
        throw new ApiError(400, "Ivalid post id");
    }
    const post = await Post.findOne({
        _id: post_id,
        isActive: true
    });
    if (!post) {
        throw new ApiError(404, "Post not found.")
    }

    const comment = await Comment.findOne({
        _id: comment_id,
        author: user._id,
        post: post_id
    });

    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }

    const { content } = req.body;

    if (content?.trim() == "") {
        throw new ApiError(400, "Comment can not be empty.")
    }

    comment.content = content;

    await comment.save();

    return res.status(200).json(new ApiResponse(200, comment, "Comment Updated"))
})



// export const getCommentById = asyncHandler(async (req, res) => {
//     const { comment_id } = req.params;

//     if (!mongoose.isValidObjectId(comment_id)) {
//         throw new ApiError(400, "Ivalid id");
//     }

//     const

// })