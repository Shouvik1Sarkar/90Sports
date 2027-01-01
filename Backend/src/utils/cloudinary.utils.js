import cloudinary from "../config/cloudinary.config.js";

export const uploadToCloudinary = (filePath, folder) =>
    cloudinary.uploader.upload(filePath, {
        folder,
        resource_type: "image",
        allowed_formats: ["jpg", "png", "webp"],
    });

export const deleteFromCloudinary = (publicId) =>
    cloudinary.uploader.destroy(publicId);