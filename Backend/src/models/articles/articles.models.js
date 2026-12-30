// models/article.model.js
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

const articleSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },
        slug: {
            type: String,
            required: true,
            unique: true
        },
        content: {
            type: String,
            required: true
        },
        excerpt: {
            type: String,
            trim: true,
            maxlength: 300
        },
        coverImage: {
            type: String,
            trim: true
        },
        sport: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Sport",
            required: true,
        },
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft",
        },

        isActive: {
            type: Boolean,
            default: true
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }
        // publishedAt: Date,
    },
    { timestamps: true }
);

// for the public lists: all sports, and one sport
articleSchema.index({ status: 1, publishedAt: -1 });
articleSchema.index({ sport: 1, status: 1, publishedAt: -1 });

articleSchema.pre("validate", function () {
    // set once, so links don't break when the title is edited
    if (!this.slug && this.title) {
        const base = this.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
        this.slug = `${base || "article"}-${randomBytes(3).toString("hex")}`;
    }

    if (this.status === "published" && !this.publishedAt) {
        this.publishedAt = new Date();
    }
});

export const Article = mongoose.model("Article", articleSchema);