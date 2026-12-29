import { User } from "../models/user/user.models.js";
import { otpEmailQueue, passwordOtpEmailQueue } from "../queues/queue.queues.js";
import ApiError from "../utils/ApiError.utils.js";
import ApiResponse from "../utils/ApiResponse.utils.js";
import asyncHandler from "../utils/AsyncHandler.utils.js";
import { send_email, send_verification_otp } from "../utils/email.utils.js";
import logger from "../utils/logger.utils.js";

import crypto from "crypto";

export const registerUser = asyncHandler(async (req, res) => {

    const { name, username, email, password } = req.body;

    if ([name, username, email, password].some(field => !field.trim())) {
        return res.status(400).json(new ApiResponse(400, null, "All fields are required"));
    }

    const existingUser = await User.findOne({
        $or: [
            { email },
            { username }
        ]
    });
    if (existingUser) {
        throw new ApiError(400, "User with this email or username already exists");
    }

    const user = await User.create(
        {
            name,
            username,
            email,
            password
        });

    if (!user) {
        throw new ApiError(500, "Failed to create user");
    }

    const emailVerificationToken = user.getEmailVerificationToken();

    if (!emailVerificationToken) {
        throw new ApiError(500, "Failed to generate email verification token");
    }
    logger.info({ emailVerificationToken }, "Email verification token:");

    await user.save({ validateBeforeSave: false });

    logger.info({ user }, "User created successfully:");

    // try {
    //     await send_email({
    //         email: user.email,
    //         subject: "Email Verification",
    //         mailGenContent: send_verification_otp(user.username, emailVerificationToken)
    //     });
    // } catch (error) {
    //     await user.deleteOne();
    //     logger.error({ err: error }, "Error while sending verification email:");
    // }

    try {


        await otpEmailQueue
            .add(
                // "send-verification-otp",
                "send-otp-email",
                {
                    email,
                    fullName: user.name,
                    otp: emailVerificationToken
                }
            );

        logger.info("Job added to OTP email queue successfully");

    } catch (error) {
        logger.error({ err: error }, "Error while adding job to OTP email queue:");
        await user.deleteOne();
        throw new ApiError(404, "Emailsending failed", error);
    }



    return res.status(200).json(new ApiResponse(200, null, "User registered successfully"));

})

export const verify_email = asyncHandler(async (req, res) => {
    const { otp } = req.body

    if (!otp) {
        throw new ApiError(400, "Otp not found.")
    }



    let hashedOtp = crypto.createHash("sha256").update(otp.trim()).digest("hex");


    const user = await User.findOne({
        $and: [
            { emailVerificationToken: hashedOtp },
            { emailVerificationExpiry: { $gt: new Date() } }
        ]
    });

    if (!user) {
        throw new ApiError(400, "Invalid OTP")
    }

    user.isEmailVerified = true



    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    if (!refreshToken || !accessToken) {
        throw new ApiError(500, "Something went wrong, loggin in.")
    }

    const encryptedRefresh = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")

    user.refreshToken = encryptedRefresh

    user.emailVerificationToken = undefined
    user.emailVerificationExpiry = undefined


    await user.save({ validateBeforeSave: true })

    // const userResult = await User.findById(user._id).select(
    //     "-password -refreshToken",
    // );
    if (user.refreshToken == crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")) {

        logger.info(true)

    }

    const options = {
        httpOnly: true,

        sameSite: "strict",
    };

    return res.status(200)
        .cookie("refreshToken", refreshToken, options)
        .cookie("accessToken", accessToken, options)
        .json(new ApiResponse(200, null, "Verified."))
})

export const resend_verification_mail = asyncHandler(async (req, res) => {

    const { email } = req.body

    if (!email) {
        throw new ApiError(401, "Email not found.")
    }
    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(404, "User not found.")
    }

    if (user.isEmailVerified) {
        throw new ApiError(400, "Email already verified.")
    }

    const otp = user.getEmailVerificationToken();

    if (!otp) {
        throw new ApiError(500, "Failed to generate OTP.")
    }
    await user.save({ validateBeforeSave: false })

    try {
        await otpEmailQueue
            .add(
                "send-verification-otp",
                {
                    email,
                    fullName: user.name,
                    otp
                }
            );
    } catch (error) {
        throw new ApiError(500, "Failed to send verification email.")
    }

    return res.status(201).json(new ApiResponse(201, {
        user
    }, "Registered."))


})

export const logIn = asyncHandler(async (req, res) => {
    const { email, username, password } = req.body

    if (!(email || username) || !password) {
        throw new ApiError(400, "Invalid Credentials.")
    }

    // const user = await User.findOne({
    //     $or: [
    //         { username: username || null },
    //         { email: email || null }
    //     ]
    // })

    const user = await User.findOne(
        email
            ? { email: email.toLowerCase().trim() }
            : { username: username.trim() }
    ).select("+password ");

    if (!user) {
        throw new ApiError(404, "user not found")
    }

    if (!user.isEmailVerified) {
        throw new ApiError(401, "Email not verified. Please verify your email.")
    }

    const matchPassword = await user.comparePassword(password)

    if (!matchPassword) {
        throw new ApiError(401, "Invalid Credentials.")
    }

    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    const encryptedRefresh = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")

    user.refreshToken = encryptedRefresh

    await user.save({ validateBeforeSave: false })

    const userResult = await User.findById(user._id).select(
        "-password -refreshToken",
    );


    if (user.refreshToken == crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex")) {

        logger.info(true)

    }

    const options = {
        httpOnly: true,
        // secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    };

    return res.status(200)
        .cookie("refreshToken", refreshToken, options)
        .cookie("accessToken", accessToken, options)
        .json(new ApiResponse(200, userResult, "User logged In."))
})

export const logout = asyncHandler(async (req, res) => {
    const user = await User.findByIdAndUpdate(
        req.user._id,
        { refreshToken: undefined },
        { new: true }
    );

    const options = {
        httpOnly: true,
        // secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    };

    return res.status(200)
        .clearCookie("refreshToken", options)
        .clearCookie("accessToken", options)
        .json(new ApiResponse(200, {}, "User logged out."))
})

export const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
        throw new ApiError(404, "User not found.")
    }

    const resetToken = user.getPasswordResetToken();

    if (!resetToken) {
        throw new ApiError(500, "Failed to generate reset token.")
    }

    await user.save({ validateBeforeSave: false })

    try {
        await passwordOtpEmailQueue
            .add(
                "send-password-reset-otp",
                {
                    email,
                    fullName: user.name,
                    otp: resetToken
                }
            );
    } catch (error) {
        throw new ApiError(500, "Failed to send password reset email.")
    }

    return res.status(200).json(new ApiResponse(200, {}, "Password reset email sent."))
})

export const validateForgottenPassword = asyncHandler(async (req, res) => {

    const { otp } = req.body;

    if (!otp) {
        throw new ApiError(401, "Otp is reqired")
    }

    const hashedToken = crypto.createHash("sha256").update(otp).digest("hex");

    const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetTokenExpiry: { $gt: Date.now() }
    });

    if (!user) {
        throw new ApiError(400, "Invalid OTP")
    }

    user.passwordResetTokenExpiry = undefined;
    user.passwordResetToken = undefined;

    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new ApiResponse(200, { userId: user._id }, "Email validated"));

})


export const resetPassword = asyncHandler(async (req, res) => {


    const { userId, new_password, repeat_password } = req.body;

    if (!new_password || !repeat_password) {
        throw new ApiError(400, "All password fields are required.");
    }


    if (new_password !== repeat_password) {
        throw new ApiError(400, "Passwords must match.");
    }

    const user = await User.findById(userId).select("+passwordResetToken +passwordResetTokenExpiry");


    if (!user) {
        throw new ApiError(400, "Invalid or expired token.");
    }

    user.password = new_password;
    user.passwordResetToken = undefined;
    user.passwordResetTokenExpiry = undefined;

    await user.save({ validateBeforeSave: false })

    return res.status(200).json(new ApiResponse(200, {}, "Password reset successfully."))
})

export const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
        throw new ApiError(404, "User not found.")
    }

    const isMatch = await user.comparePassword(oldPassword);

    if (!isMatch) {
        throw new ApiError(400, "Invalid old password.")
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully."));
});