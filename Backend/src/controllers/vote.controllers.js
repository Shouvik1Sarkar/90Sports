// /votes/posts/:post_id

import mongoose from "mongoose";
import { Post } from "../models/posts/post.models.js";
import { Vote } from "../models/posts/vote.models.js";
import ApiError from "../utils/ApiError.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js"
import ApiResponse from "../utils/ApiResponse.utils.js";
import { Comment } from "../models/posts/comments.models.js";



const applyVote = async ({ userId, targetType, targetId, value, Model }) => {
    const existing = await Vote.findOne({ user: userId, targetType, targetId });

    const field = value === 1 ? "upvotes" : "downvotes";
    const oldField = value === 1 ? "downvotes" : "upvotes";
    const myVote = existing?.value === value ? 0 : value;

    if (!existing) {
        await Vote.create({ user: userId, targetType, targetId, value });
        await Model.updateOne({ _id: targetId }, { $inc: { [field]: 1 } });
    } else if (existing.value === value) {
        await existing.deleteOne();
        await Model.updateOne({ _id: targetId }, { $inc: { [field]: -1 } });
    } else {
        existing.value = value;
        await existing.save();
        await Model.updateOne({ _id: targetId }, { $inc: { [field]: 1, [oldField]: -1 } });
    }

    const updated = await Model.findById(targetId).select("upvotes downvotes");

    return { upvotes: updated.upvotes, downvotes: updated.downvotes, myVote };
};

export const votePost = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.")
    }

    const { post_id } = req.params;

    if (!mongoose.isValidObjectId(post_id)) {
        throw new ApiError(400, "Invalid post id.");
    }

    const post = await Post.findOne({
        _id: post_id,
        isActive: true
    })

    if (!post) {
        throw new ApiError(404, "Post not found")
    }



    const { value } = req.body;
    if (value !== 1 && value !== -1) {
        throw new ApiError(400, "Value must be 1 or -1.");
    }

    const val = await applyVote({ userId: user._id, targetType: "Post", targetId: post_id, value, Model: Post })

    return res.status(200).json(new ApiResponse(200, val, "Vote recorded."));

});

export const voteComment = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged in.")
    }

    const { comment_id } = req.params;

    if (!mongoose.isValidObjectId(comment_id)) {
        throw new ApiError(400, "Invalid comment id.");
    }

    const comment = await Comment.findOne({
        _id: comment_id,
        isDeleted: false
    })

    if (!comment) {
        throw new ApiError(404, "Comment not found")
    }

    const postIsActive = await Post.findOne({ _id: comment.post, isActive: true });

    if (!postIsActive) {
        throw new ApiError(404, "Post not found");
    }


    const { value } = req.body;
    if (value !== 1 && value !== -1) {
        throw new ApiError(400, "Value must be 1 or -1.");
    }

    const val = await applyVote({ userId: user._id, targetType: "Comment", targetId: comment._id, value, Model: Comment })

    return res.status(200).json(new ApiResponse(200, val, "Vote recorded."));

})
