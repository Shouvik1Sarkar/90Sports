import { configDotenv } from "dotenv";

configDotenv({ path: `.env.${process.env.NODE_ENV ?? "development"}.local` });

export const {
    PORT,
    MONGO_URI,
    SMTP_USER,
    SMTP_PASS,
    SMTP_HOST,
    SMTP_PORT, REDIS_URL,
    ACCESS_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRY,
    REFRESH_TOKEN_SECRET,
    REFRESH_TOKEN_EXPIRY, CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
    CLOUDINARY_HOST,
} = process.env;