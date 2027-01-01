// models/vote.model.js
import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

const voteSchema = new mongoose.Schema(
    {
        user: {
            type: ObjectId,
            ref: "User",
            required: true
        },
        targetType: {
            type: String,
            enum: ["Post", "Comment"],
            required: true
        },
        targetId: {
            type: ObjectId,
            required: true,
            refPath: "targetType"
        },
        value: {
            type: Number,
            enum: [1, -1],
            required: true
        },
    },
    { timestamps: true }
);

// one vote per user per post or comment
voteSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });

export const Vote = mongoose.model("Vote", voteSchema);