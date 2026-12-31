// models/comment.model.js
import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

const commentSchema = new mongoose.Schema(
    {
        post: {
            type: ObjectId,
            ref: "Post",
            required: true
        },
        parent: {
            type: ObjectId,
            ref: "Comment",
            default: null
        }, // null = main comment
        author: {
            type: ObjectId,
            ref: "User",
            required: true
        },
        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },
        upvotes: {
            type: Number,
            default: 0
        },
        downvotes: {
            type: Number,
            default: 0
        },
        replyCount: {
            type: Number,
            default: 0
        },
        isDeleted: {
            type: Boolean,
            default: false
        },
    },
    { timestamps: true }
);

commentSchema.index({ post: 1, parent: 1, createdAt: -1 });

export const Comment = mongoose.model("Comment", commentSchema);