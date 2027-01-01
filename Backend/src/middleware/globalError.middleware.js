import logger from "../utils/logger.utils.js";


function globalError(err, req, res, next) {
    const statusCode = err.statusCode || err.status || 500;

    logger.info(
        {
            err,
            method: req.method,
            url: req.originalUrl,
            statusCode,
            userId: req.user?._id?.toString() || null,
            ip: req.ip,
        },
        "Request failed",
    );
    // if (err instanceof multer.MulterError) {
    //     return res.status(400).json({ success: false, message: err.message });
    // }


    try {
        return res.status(statusCode).json({
            message: err.message || "Something went wrong",
            statusCode: statusCode,
            errors: err.errors || [],
            success: err.success || false,
            data: err.data || null,
        });
    } catch (error) {
        next(error);
    }
}

export default globalError;