import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { ApiError } from "../utils/ApiError.js"; // use your actual path

const uploadDir = path.resolve("uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const extensions = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
};

const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, uploadDir),
        filename: (req, file, cb) => {
            const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
            cb(null, unique + extensions[file.mimetype]);
        },
    }),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5 MB
    fileFilter: (req, file, cb) => {
        if (Object.hasOwn(extensions, file.mimetype)) return cb(null, true);
        cb(new ApiError(400, "Only JPG, PNG and WebP images are allowed."));
    },
});

// delete the temp file when the request ends, whether it succeeded or failed
const removeTempFile = (req, res, next) => {
    if (req.file) {
        res.once("close", () => fs.unlink(req.file.path, () => { }));
    }
    next();
};

export const uploadImage = (field) => [upload.single(field), removeTempFile];

console.log("upload passed2");