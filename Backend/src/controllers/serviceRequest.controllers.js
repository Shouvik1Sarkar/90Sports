import mongoose from "mongoose";
import { ServiceRequest } from "../models/serviceRequest/serviceResquest.models.js";
import ApiError from "../utils/ApiError.utils";
import ApiResponse from "../utils/ApiResponse.utils";
import asyncHandler from "../utils/AsyncHandler.utils.js";



/**
 * Right now we have hard coded services
 * now create a schema
 * so admins can update later the services.
 */



// send email to the request sender and the admins

export const serviceRequest = asyncHandler(async (req, res) => {

    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const phone = req.body.phone?.replace(/[\s-]/g, "");
    const { services } = req.body;

    if (!name?.trim() || !phone || !email) {
        throw new ApiError(400, "Name and phones numbers required.")
    }


    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const count = await ServiceRequest.countDocuments({
        $or: [{ email }, { phone }],
        createdAt: { $gte: since },
    });

    if (count >= 3) throw new ApiError(429, "You've already sent several requests. We'll contact you soon.");


    const filter = {}

    if (name) filter.name = name;
    if (email) filter.email = email;
    if (phone) filter.phone = phone;
    if (services) filter.services = services;

    const serviceRequest = await ServiceRequest.create(filter);

    if (!serviceRequest) {
        throw new ApiError(400, "Service request not created.")
    }

    return res.status(201).json(new ApiResponse(201, null, "request sent."))



});

// admins only

// add pagination
export const get_all_requests = asyncHandler(async (req, res) => {

    const filter = {};

    const { status } = req.query

    if (status) {
        if (!["new", "contacted", "completed", "dismissed"].includes(status)) {
            throw new ApiError(400, "Invalid status");
        }
        filter.status = status;
    }

    const getServices = await ServiceRequest.find(filter).populate([
        { path: "contactedBy", select: "name" },
        { path: "closedBy", select: "name" },
        { path: "dismissedBy", select: "name" }
    ]);

    return res.status(200).json(new ApiResponse(200, getServices, "Get all the services"))
});

export const change_status_requests = asyncHandler(async (req, res) => {

    const { status } = req.body
    const { request_id } = req.params;

    if (!mongoose.isValidObjectId(request_id)) {
        throw new ApiError(400, "Invalid id")
    }

    if (!status) {
        throw new ApiError(401, "Status required")
    }

    if (!["contacted", "closed", "dismissed"].includes(status)) {
        throw new ApiError(401, "Invalid status")
    }



    const allowedFrom = {
        contacted: ["new"],
        completed: ["contacted"],
        dismissed: ["contacted"], //  ["new", "contacted"]
    };

    if (!Object.hasOwn(allowedFrom, status)) throw new ApiError(400, "Invalid status");

    const updated = await ServiceRequest.findOneAndUpdate(
        { _id: request_id, status: { $in: allowedFrom[status] } },
        { status, [`${status}By`]: req.user._id },
        { new: true }
    );

    if (!updated) throw new ApiError(404, "Request not found or status change not allowed.")

    return res.status(200).json(new ApiResponse(200, updated, "Get all the services"))
});