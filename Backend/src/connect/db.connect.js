import mongoose from "mongoose";
import logger from "../utils/logger.utils.js";
import { MONGO_URI } from "../config/env.config.js";

async function connectDB() {
    try {
        await mongoose.connect(MONGO_URI)

        logger.info(("MongoDB successfully connected."))

    } catch (error) {

        logger.error(error, "Error connecting mongodb, ");
        process.exit(1)
    }
}
export default connectDB