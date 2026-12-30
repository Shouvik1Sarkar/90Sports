// Public

import e from "express";
import { USER_ROLES } from "../constants.js";
import { Article } from "../models/articles/articles.models.js";
import { Sport } from "../models/sports/sport.models.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";
import mongoose from "mongoose";
import logger from "../utils/logger.utils.js";
import { User } from "../models/user/user.models.js";

// getArticles: published only, with a ?sport= filter and pagination
// getArticleBySlug: one published article

// Admin

// createArticle: saves as a draft by default
// updateArticle: edit fields
// deleteArticle // activate deactivate document
// publishArticle: draft → published   
// unpublishArticle: back to draft
// getAllArticlesAdmin: includes drafts
// getArticleById:loads a draft into the edit form


// create articles ************************
export const createArticle = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user || user.role == USER_ROLES.MEMBER) {
        throw new ApiError(403, "Access denied. Admins only.");
    }

    const { title, content, sport, excerpt } = req.body;

    if (!title || !content || !sport) {
        throw new ApiError(400, "Title, content and sport are required");
    }

    const slug = sport.toLowerCase().replace(/\s+/g, "-");

    const findSport = await Sport.findOne({ slug, isActive: true });

    if (!findSport) {
        throw new ApiError(404, "Sport not found");
    }



    const article = await Article.create({
        title,
        content: content.trim() || "write here",
        sport: findSport._id,
        excerpt: excerpt?.trim() || `${title.trim().substring(0, 150)}...`,
        author: user._id,
    })

    if (!article) {
        throw new ApiError(400, "Article creation failed");
    }

    // article.status = "published";

    // await article.save();

    const val = await article.populate([{ path: "author", select: "name" }, { path: "sport", select: "name" }])
    console.log(val);

    res.status(201).json(new ApiResponse(201, val, "Article created successfully"));

})


// get articles *************************
export const getArticles = asyncHandler(async (req, res) => {

    const filter = {
        status: "published",
        isActive: true
    };

    const { sport } = req.query

    if (sport) {
        const findSport = await Sport.findOne({ slug: String(sport), isActive: true });
        if (!findSport) {
            throw new ApiError(404, "Sport not found.");
        }
        filter.sport = findSport._id;
    }

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;
    const total = await Article.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    const articles = await Article.find(filter).select("-content")
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate([{ path: "author", select: "name" }, { path: "sport", select: "name slug" }]);



    return res.status(200).json(new ApiResponse(200, {
        articles, page,
        limit, total, totalPages
    }, "All the articles."))


})

export const getArticleBySlug = asyncHandler(async (req, res) => {
    // messi-scored-a-hattrick-cf7af3

    const { slug } = req.params;
    if (!slug) {
        throw new ApiError(400, "Slug is required")
    }

    const article = await Article.findOne({
        slug,
        status: "published",
        isActive: true,
    })
        .populate("author", "name")
        .populate("sport", "name slug");

    if (!article) {
        throw new ApiError(404, "Article not found.")
    }

    return res.status(200).json(new ApiResponse(200, article, "Article here"));
})

export const getArticleById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Not a valid id.");
    }

    const article = await Article.findById(id);
    if (!article) {
        throw new ApiError(404, "Article not found.");
    }

    const isAuthor = article.author.equals(req.user._id);
    const isSuperAdmin = req.user.role === USER_ROLES.SUPER_ADMIN;
    const isHidden = !article.isActive || article.status == "draft";

    if (isHidden && !isAuthor && !isSuperAdmin) {
        throw new ApiError(403, "Not allowed to view this article.");
    }

    const value = await article.populate([{ "path": "sport", select: "name" }, { "path": "author", select: "name" }, { "path": "updatedBy", select: "name" }])

    return res.status(200).json(new ApiResponse(200, value, "Article here"));
});

export const getAllDraftArticles = asyncHandler(async (req, res) => {
    const filter = { status: "draft", isActive: true };

    if (req.user.role !== USER_ROLES.SUPER_ADMIN) {
        filter.author = req.user._id;
    }

    const articles = await Article.find(filter)
        .sort({ updatedAt: -1 })
        .populate("sport", "name")
        .populate("author", "name")
        .populate("updatedBy", "name");

    return res.status(200).json(new ApiResponse(200, articles, "Draft articles"));
});

export const getAllArticlesOfMine = asyncHandler(async (req, res) => {
    const user = req.user;
    if (!user) {
        throw new ApiError(401, "User not logged in.")
    }

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;
    const total = await Article.countDocuments({ author: user._id });
    const totalPages = Math.ceil(total / limit);

    const articles = await Article.find({ author: user._id }).select("-content")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate([{ path: "author", select: "name" }, { path: "sport", select: "name" }]);

    return res.status(200).json(new ApiResponse(200, {
        articles, page,
        limit,
        total,
        totalPages
    }, "All the articles."))
})


// update articles *******************

export const updateArticle = asyncHandler(async (req, res) => {

    const user = req.user;
    if (!user) {

        throw new ApiError(401, "User not logged in.")
    }
    const { id } = req.params; // article id.

    if (!id) {
        throw new ApiError(400, "ID required.")
    }

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid article id.");
    }

    const article = await Article.findById(id);
    if (!article) throw new ApiError(404, "Article not found");

    const isAuthor = article.author.equals(user._id);
    const isSuperAdmin = req.user.role === USER_ROLES.SUPER_ADMIN;

    if (!isAuthor && !isSuperAdmin) {

        throw new ApiError(403, "Only Author and Super Admin can update the article.")

    }

    const { title, content, excerpt } = req.body;


    if (title) article.title = title;
    if (content) article.content = content;
    if (excerpt !== undefined) article.excerpt = excerpt;

    article.updatedBy = user._id;


    await article.save();


    const updatedArticle = await article.populate([
        { path: "sport", select: "name" },
        { path: "author", select: "name" },
        { path: "updatedBy", select: "name" }
    ])
    return res.status(200).json(new ApiResponse(200, updatedArticle, "Article updated."))





})


// activate deactivate articles *******************

export const activateDeactivateArticle = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged In.")
    }


    const { id } = req.params; // article id.

    if (!id) {
        throw new ApiError(400, "ID required.")
    }

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid article id.");
    }

    const article = await Article.findById(id);
    if (!article) throw new ApiError(404, "Article not found");

    const isAuthor = article.author.equals(user._id);
    const isSuperAdmin = req.user.role === USER_ROLES.SUPER_ADMIN;

    if (!isAuthor && !isSuperAdmin) {
        throw new ApiError(403, "Only Author and Super Admin can activate or deactivate the article.")
    }

    const { isActive } = req.body;
    if (typeof isActive !== "boolean") throw new ApiError(400, "isActive must be true or false");
    article.isActive = isActive;

    await article.save();

    const answer = article.isActive == true ? "document activated" : "document deactivated"

    return res.status(200).json(new ApiResponse(200, null, answer));
});


// publish unpublish articles *******************

export const publishUnPublishArticle = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user) {
        throw new ApiError(401, "User not logged In.")
    }


    const { id } = req.params; // article id.

    if (!id) {
        throw new ApiError(400, "ID required.")
    }

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid article id.");
    }

    const article = await Article.findById(id);
    if (!article) throw new ApiError(404, "Article not found");

    const isAuthor = article.author.equals(user._id);
    const isSuperAdmin = req.user.role === USER_ROLES.SUPER_ADMIN;

    if (!isAuthor && !isSuperAdmin) {
        throw new ApiError(403, "Only Author and Super Admin can publish or draft the article.")
    }

    const { status } = req.body;
    if (!["draft", "published"].includes(status)) throw new ApiError(400, "Invalid status");
    if (status === "published" && !article.isActive) {
        throw new ApiError(400, "Activate the article first");
    }
    article.status = status;
    await article.save();
    const message = article.status == "draft" ? "un-published" : "published"

    return res.status(200).json(new ApiResponse(200, null, message));
})

// export const saveContent = asyncHandler(async (req, res) => {

//     const user = req.user;

//     if (!user) {
//         throw new ApiError(401, "User not logged in.");
//     }

//     if (user.role == USER_ROLES.MEMBER) {
//         throw new ApiError(400, "Only Admins can write or update articles.");
//     }

//     const { id } = req.params;

//     if (!id) {
//         throw new ApiError(400, "Id is required.");
//     }

//     if (!mongoose.isValidObjectId(id)) {

//         throw new ApiError("Id is not valid")
//     }

//     const article = await Article.findById(id);

//     if (!article) {
//         throw new ApiError(404, "Article not found.")
//     }

//     const { content } = req.body;
//     if (!content) {
//         throw new ApiError(400, "Content is required");
//     }



// });