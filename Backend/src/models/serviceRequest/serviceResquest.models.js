// models/serviceRequest.model.js
import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

const serviceRequestSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 60
        },
        email: {
            type: String,
            // required: true,
            trim: true,
            lowercase: true,
            maxlength: 254,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
            match: /^\+?[0-9]{10,15}$/,
        },
        services: {
            type: [{
                type: String,
                enum: {
                    values: ["social media management", "video editor", "photographer", "will tell over phone"],
                    message: "{VALUE} is not a supported service"
                }
            }],
            default: ["will tell over phone"]
        }, // optional
        // message: { type: String, trim: true, maxlength: 1000 },  // optional
        status: {
            type: String,
            enum: ["new", "contacted", "closed", "dismissed"],
            default: "new",
        },
        user: {
            type: ObjectId,
            ref: "User",
            default: null
        }, // if logged in

        contactedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        closedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        dismissedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    {
        timestamps: true
    }
);

serviceRequestSchema.index({ status: 1, createdAt: -1 }); // admin list
serviceRequestSchema.index({ email: 1, createdAt: -1 });  // spam check
serviceRequestSchema.index({ phone: 1, createdAt: -1 });  // spam check

export const ServiceRequest = mongoose.model("ServiceRequest", serviceRequestSchema);