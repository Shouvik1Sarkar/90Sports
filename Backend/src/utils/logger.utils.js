// npm install pino pino-pretty
import pino from "pino";


const logger = pino({
    level: process.env.LOG_LEVEL || "info",

    transport: process.env.NODE_ENV !== "production"
        ? {
            target: "pino-pretty",
            options: {
                colorize: true,
                translateTime: "SYS:standard",
                ignore: "pid,hostname,time", // jsust removes pid, hostname, and time from the log output

            }
        }
        : undefined
});


export default logger;