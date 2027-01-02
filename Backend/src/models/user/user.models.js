
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { user_role_enum, USER_ROLES, USER_STATUS, user_status_enum } from "../../constants.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import {

    ACCESS_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRY,
    REFRESH_TOKEN_SECRET,
    REFRESH_TOKEN_EXPIRY
} from "../../config/env.config.js";
import logger from "../../utils/logger.utils.js";



const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 60,
        },

        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            minlength: 3,
            maxlength: 30,
            // match: /^[a-z0-9_]+$/,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },

        emailVerificationToken: {
            type: String,
            select: false
        },
        emailVerificationExpiry: {
            type: Date
        },
        isEmailVerified: {
            type: Boolean,
            default: false,
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false,
        },
        role: {
            type: String,
            enum: user_role_enum, // ["admin","member"]
            default: USER_ROLES.MEMBER, // "member"
        },
        status: {
            type: String,
            enum: user_status_enum, // ["active","banned" ]
            default: USER_STATUS.ACTIVE, // "active"
        },

        avatar: {
            type: String
        },
        avatarPublicId: {
            type: String
        },
        bio: {
            type: String,
            trim: true,
            maxlength: 200,
        },

        passwordResetToken: {
            type: String,
            select: false
        },
        passwordResetTokenExpiry: {
            type: Date
        },
        refreshToken: {
            type: String,
            select: false
        },
    },
    {
        timestamps: true
    }
);


userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidate) {

    return await bcrypt.compare(candidate, this.password);
};

userSchema.methods.getEmailVerificationToken = function () {
    const num = crypto.randomInt(100000, 1000000).toString();

    let hashedOtp = crypto.createHash("sha256").update(num).digest("hex");

    this.emailVerificationToken = hashedOtp;
    this.emailVerificationExpiry = new Date(Date.now() + 20 * 60 * 1000);
    return num;
};

userSchema.methods.generateAccessToken = function () {
    return jwt.sign({ _id: this._id }, ACCESS_TOKEN_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
    });


}
userSchema.methods.generateRefreshToken = function () {
    return jwt.sign({ _id: this._id }, REFRESH_TOKEN_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRY,
    });
}

userSchema.methods.getPasswordResetToken = function () {
    const num = crypto.randomInt(100000, 1000000).toString();

    let hashedOtp = crypto.createHash("sha256").update(num).digest("hex");

    this.passwordResetToken = hashedOtp;
    this.passwordResetTokenExpiry = new Date(Date.now() + 20 * 60 * 1000);

    return num;
}

export const User = mongoose.model("User", userSchema);