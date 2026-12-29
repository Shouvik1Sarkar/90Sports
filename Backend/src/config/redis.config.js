// src/config/redis.config.js
import { Redis } from "ioredis";
import { REDIS_URL } from "./env.config.js";
import logger from "../utils/logger.utils.js";

export const redisConnection = new Redis(REDIS_URL, {
    maxRetriesPerRequest: null, // BullMQ workers require this
});

redisConnection.on("ready", () => logger.info("Redis connected"));
redisConnection.on("error", (err) => logger.error(err, "Redis error"));