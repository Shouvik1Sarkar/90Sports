import mongoose from "mongoose";
import { USER_ROLES } from "../constants.js";
import { Sport } from "../models/sports/sport.models.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";
import logger from "../utils/logger.utils.js";
import { get } from "mongoose";

export const createSport = asyncHandler(async (req, res) => {

    const user = req.user;

    if (!user || user.role == USER_ROLES.MEMBER) {
        throw new ApiError(403, "Access denied. Admins only.");
    }

    const { name, description } = req.body;

    if (!name) {
        throw new ApiError(400, "Sport name is required");
    }

    const slug = name.toLowerCase().replace(/\s+/g, "-");

    const existingSport = await Sport.findOne({ slug });
    if (existingSport) {
        throw new ApiError(400, "Sport with this name already exists");
    }

    const newSport = await Sport.create({ name, slug, description });
    await newSport.save();

    res.status(201).json(new ApiResponse(201, newSport, "Sport created successfully"));

});

export const getAllSports = asyncHandler(async (req, res) => {
    const sports = await Sport.find(
        {
            isActive: true
        }).sort({ name: 1 });

    res.status(200).json(new ApiResponse(200, sports, "Sports fetched successfully"));
});

export const getSportBySlug = asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const sport = await Sport.findOne({ slug, isActive: true });

    if (!sport) {
        throw new ApiError(404, "Sport not found");
    }

    res.status(200).json(new ApiResponse(200, sport, "Sport fetched successfully"));
});

export const getSportById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid sport id");
    }

    const sport = await Sport.findById(id);


    if (!sport) {
        throw new ApiError(404, "Sport not found");
    }

    res.status(200).json(new ApiResponse(200, sport, "Sport fetched successfully"));
});

export const deactivateSport = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid sport id");
    }

    const sport = await Sport.findByIdAndUpdate(id, { isActive: false });

    if (!sport) {
        throw new ApiError(404, "Sport not found");
    }

    res.status(200).json(new ApiResponse(200, null, "Sport deactivated"));
});

export const updateSport = asyncHandler(async (req, res) => {
    const user = req.user;

    if (!user || user.role == USER_ROLES.MEMBER) {
        throw new ApiError(403, "Access denied. Admins only.");
    }

    const { id } = req.params;


    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid sport id");
    }

    const getsport = await Sport.findById(id);

    if (!getsport) {
        throw new ApiError(404, "Sport not found");
    }

    const { name, description } = req.body;

    let slug;

    if (name && name.trim() !== "") {
        slug = name.trim().toLowerCase().replace(/\s+/g, "-");
        if (getsport.slug !== slug) {
            const existingSport = await Sport.findOne({ slug });
            if (existingSport) {
                throw new ApiError(400, "Sport with this name already exists");
            }
        }
        getsport.name = name
        getsport.slug = slug
    }


    if (description && description.trim() !== "") {
        getsport.description = description;
    }



    await getsport.save();

    res.status(200).json(new ApiResponse(200, getsport, "Sport updated successfully"));
});
