import mongoose from "mongoose";
import app from "./src/app.js";
import { PORT } from "./src/config/env.config.js";
import connectDB from "./src/connect/db.connect.js";
import { redisConnection } from "./src/config/redis.config.js";
import logger from "./src/utils/logger.utils.js";

import otpEmailWorker from "./src/workers/otpEmail.workers.js";
import passwordOtpEmailWorker from "./src/workers/forgotPasswordOtp.js";

const port = PORT || 4000;

await connectDB();

const server = app.listen(port, (err) => {
    if (err) throw err;
    logger.info(`Server running on port ${port}`);
});

const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down`);

    // force exit if cleanup hangs
    setTimeout(() => process.exit(1), 10_000).unref();

    server.close(async () => {
        await mongoose.disconnect();
        await redisConnection.quit();
        process.exit(0);
    });
};

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
