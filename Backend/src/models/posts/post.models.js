// models/post.model.js
import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

const postSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300
        },
        description: {
            type: String,
            trim: true,
            maxlength: 5000
        },
        image: {
            type: String,
            trim: true
        },
        sport: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Sport",
            required: true
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        upvotes: {
            type: Number,
            default: 0
        },
        downvotes: {
            type: Number,
            default: 0
        },
        commentCount: {
            type: Number,
            default: 0
        },
        isActive: {
            type: Boolean,
            default: true
        },
    },
    { timestamps: true }
);

postSchema.index({ isActive: 1, createdAt: -1 });           // all sports
postSchema.index({ sport: 1, isActive: 1, createdAt: -1 }); // one sport

export const Post = mongoose.model("Post", postSchema);