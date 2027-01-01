// Require the cloudinary library
import { v2 as cloudinary } from "cloudinary";
import {
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    CLOUDINARY_HOST,
} from "./env.config.js";

// Return "https" URLs by setting secure: true
cloudinary.config({
    secure: true,
    api_key: CLOUDINARY_API_KEY,
    cloud_name: CLOUDINARY_HOST,
    api_secret: CLOUDINARY_API_SECRET,
});

// Log the configuration

export default cloudinary;