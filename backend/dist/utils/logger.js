"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.imageLogger = exports.logger = void 0;
const winston_1 = __importDefault(require("winston"));
const date_fns_1 = require("date-fns");
const path_1 = __importDefault(require("path"));
// Define custom levels
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    http: 3,
    debug: 4,
};
// Determine appropriate level based on environment
const level = () => {
    const env = process.env.NODE_ENV || "development";
    const isDevelopment = env === "development";
    return isDevelopment ? "debug" : "warn";
};
// Define colors for each level
const colors = {
    error: "red",
    warn: "yellow",
    info: "green",
    http: "magenta",
    debug: "white",
};
// Add colors to Winston
winston_1.default.addColors(colors);
// Custom format for structured logging
const logFormat = winston_1.default.format.combine(winston_1.default.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }), winston_1.default.format.colorize({ all: true }), winston_1.default.format.printf((info) => {
    // Handle metadata objects in the message
    const metadata = info.metadata ? ` - ${JSON.stringify(info.metadata)}` : '';
    return `${info.timestamp} ${info.level}: ${info.message}${metadata}`;
}));
// Create logs directory if it doesn't exist
const logsDir = path_1.default.join(process.cwd(), 'logs');
class ImageLogger {
    constructor() {
        this.logger = winston_1.default.createLogger({
            level: level(),
            levels,
            format: logFormat,
            transports: [
                new winston_1.default.transports.Console(),
                new winston_1.default.transports.File({
                    filename: path_1.default.join(logsDir, "error.log"),
                    level: "error",
                }),
                new winston_1.default.transports.File({
                    filename: path_1.default.join(logsDir, `image-uploads-${(0, date_fns_1.format)(new Date(), 'yyyy-MM-dd')}.log`),
                }),
            ],
        });
    }
    logImageUpload(fileName, userId, fileSize, mimeType) {
        const metadata = {
            fileName,
            userId,
            fileSize: `${(fileSize / 1024).toFixed(2)}KB`,
            mimeType
        };
        this.logger.info('Image Upload', { metadata });
    }
    logImageDelete(fileName, userId) {
        const metadata = {
            fileName,
            userId,
            action: 'deleted'
        };
        this.logger.info('Image Delete', { metadata });
    }
    logError(error, context) {
        const metadata = {
            error: error.message,
            stack: error.stack,
            context
        };
        this.logger.error('Error', { metadata });
    }
}
const transports = [
    new winston_1.default.transports.Console(),
    new winston_1.default.transports.File({
        filename: "logs/error.log",
        level: "error",
    }),
    new winston_1.default.transports.File({ filename: "logs/all.log" }),
];
exports.logger = winston_1.default.createLogger({
    level: level(),
    levels,
    format: logFormat,
    transports,
});
exports.imageLogger = new ImageLogger();
