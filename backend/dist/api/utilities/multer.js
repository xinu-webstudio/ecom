"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateImageVersions = exports.streamUploadFile = exports.processFilesSingle = exports.processFiles = exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const promises_1 = __importDefault(require("fs/promises"));
const logger_1 = require("../../utils/logger");
const sharp_1 = __importDefault(require("sharp"));
const uuid_1 = require("uuid");
const p_limit_1 = __importDefault(require("p-limit"));
// Constants
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/svg+xml",
    "image/webp",
    "application/octet-stream",
]);
const ALLOWED_FILE_EXTENSIONS = /\.(jpg|jpeg|png|svg|webp)$/i;
const STORAGE_PATH = path_1.default.join(process.cwd(), "public");
const UPLOAD_PATH = path_1.default.join(STORAGE_PATH, "uploads");
const DOCUMENT_PATH = path_1.default.join(STORAGE_PATH, "documents");
const MAX_CONCURRENT_UPLOADS = 5;
// Image processing configurations with quality settings
const IMAGE_CONFIGS = {
    thumbnail: {
        width: 150,
        height: 150,
        quality: { jpeg: 75, png: 80, webp: 70 }
    },
    medium: {
        width: 800,
        height: 800,
        quality: { jpeg: 85, png: 90, webp: 80 }
    },
    original: {
        width: 1920,
        height: 1080,
        quality: { jpeg: 90, png: 95, webp: 85 }
    },
};
// Compression settings for different use cases
const COMPRESSION_SETTINGS = {
    mobile: {
        preferWebP: true,
        generateSizes: ['thumbnail', 'medium'],
        defaultQuality: { jpeg: 80, png: 85, webp: 75 }
    },
    web: {
        preferWebP: true,
        generateSizes: ['thumbnail', 'medium', 'original'],
        defaultQuality: { jpeg: 85, png: 90, webp: 80 }
    }
};
// Function to detect image type from buffer
const detectImageType = (buffer) => {
    // Check for PNG
    if (buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47) {
        return "image/png";
    }
    // Check for JPEG
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return "image/jpeg";
    }
    // Check for WebP
    if (buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP") {
        return "image/webp";
    }
    // Check for SVG (text-based format)
    const possibleSvg = buffer.toString("ascii", 0, 100).toLowerCase();
    if (possibleSvg.includes("<svg") || possibleSvg.includes("<?xml")) {
        return "image/svg+xml";
    }
    return null;
};
// Initialize upload directories
const initializeUploadDirs = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Ensure the main upload directories exist
        yield promises_1.default.mkdir(UPLOAD_PATH, { recursive: true });
        yield promises_1.default.mkdir(DOCUMENT_PATH, { recursive: true });
        // Create subdirectories for different sizes
        for (const size of Object.keys(IMAGE_CONFIGS)) {
            yield promises_1.default.mkdir(path_1.default.join(UPLOAD_PATH, size), { recursive: true });
        }
        logger_1.logger.info("Upload directories initialized successfully");
    }
    catch (error) {
        logger_1.logger.error("Failed to initialize upload directories:", error);
        throw error;
    }
});
// Initialize on startup
initializeUploadDirs().catch((err) => {
    logger_1.logger.error("Critical error during initialization:", err);
    process.exit(1);
});
// File filter function with enhanced validation
const fileFilter = (req, file, cb) => {
    try {
        // Check mime type
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
            cb(new Error(`Invalid file type: ${file.mimetype}. Only JPEG, JPG, PNG, WebP, and SVG are allowed`));
            return;
        }
        // Check file extension
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        if (!ALLOWED_FILE_EXTENSIONS.test(ext)) {
            cb(new Error(`Invalid file extension: ${ext}. Only .jpg, .jpeg, .png, .webp, and .svg are allowed`));
            return;
        }
        // Additional validation can be added here
        cb(null, true);
    }
    catch (error) {
        logger_1.logger.error("Error in file filter:", error);
        cb(new Error("Error processing file"));
    }
};
// Optimized Sharp configuration
sharp_1.default.cache(false); // Disable sharp cache to reduce memory usage
sharp_1.default.concurrency(5); // Control CPU usage per Sharp instance
// Multer configuration using memory storage
exports.upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE,
    },
});
// Helper function to get optimal format and quality
const getOptimalFormat = (originalMimeType, size = 'original') => {
    const config = IMAGE_CONFIGS[size];
    // For thumbnails and small images, prefer WebP for better compression
    if (size === 'thumbnail') {
        return {
            format: 'webp',
            extension: 'webp',
            quality: config.quality.webp
        };
    }
    // For medium size, use WebP for photos, keep PNG for graphics
    if (size === 'medium') {
        if (originalMimeType === 'image/png') {
            return {
                format: 'png',
                extension: 'png',
                quality: config.quality.png
            };
        }
        return {
            format: 'webp',
            extension: 'webp',
            quality: config.quality.webp
        };
    }
    // For original size, preserve format but optimize
    switch (originalMimeType) {
        case 'image/jpeg':
        case 'image/jpg':
            return {
                format: 'jpeg',
                extension: 'jpg',
                quality: config.quality.jpeg
            };
        case 'image/png':
            return {
                format: 'png',
                extension: 'png',
                quality: config.quality.png
            };
        case 'image/webp':
            return {
                format: 'webp',
                extension: 'webp',
                quality: config.quality.webp
            };
        default:
            return {
                format: 'jpeg',
                extension: 'jpg',
                quality: config.quality.jpeg
            };
    }
};
// Optimized file processing function with multiple sizes
const processFile = (fileBuffer_1, documentType_1, originalMimeType_1, ...args_1) => __awaiter(void 0, [fileBuffer_1, documentType_1, originalMimeType_1, ...args_1], void 0, function* (fileBuffer, documentType, originalMimeType, generateMultipleSizes = true) {
    try {
        // Detect actual file type if it's octet-stream
        let mimeType = originalMimeType;
        if (originalMimeType === "application/octet-stream") {
            const detectedType = detectImageType(fileBuffer);
            if (!detectedType) {
                throw new Error("Invalid or unsupported image format");
            }
            mimeType = detectedType;
        }
        // SVGs don't need processing - handle them separately
        if (mimeType === "image/svg+xml") {
            const date = new Date();
            const filename = `${(0, uuid_1.v4)()}.svg`;
            const relativePath = path_1.default.join(String(date.getFullYear()), String(date.getMonth() + 1).padStart(2, "0"), documentType, filename);
            const fullPath = path_1.default.join(DOCUMENT_PATH, relativePath);
            yield promises_1.default.mkdir(path_1.default.dirname(fullPath), { recursive: true });
            yield promises_1.default.writeFile(fullPath, fileBuffer);
            return `/documents/${relativePath}`;
        }
        // Generate multiple sizes if requested
        if (generateMultipleSizes) {
            const results = {};
            const date = new Date();
            const baseDir = path_1.default.join(String(date.getFullYear()), String(date.getMonth() + 1).padStart(2, "0"), documentType);
            // Process each size
            for (const [sizeName, config] of Object.entries(IMAGE_CONFIGS)) {
                const formatInfo = getOptimalFormat(mimeType, sizeName);
                const filename = `${(0, uuid_1.v4)()}-${sizeName}.${formatInfo.extension}`;
                const relativePath = path_1.default.join(baseDir, filename);
                const fullPath = path_1.default.join(DOCUMENT_PATH, relativePath);
                // Create directory structure if it doesn't exist
                yield promises_1.default.mkdir(path_1.default.dirname(fullPath), { recursive: true });
                // Process image with Sharp
                let sharpInstance = (0, sharp_1.default)(fileBuffer)
                    .resize(config.width, config.height, {
                    fit: "inside",
                    withoutEnlargement: true,
                });
                // Apply format-specific compression
                switch (formatInfo.format) {
                    case 'jpeg':
                        sharpInstance = sharpInstance.jpeg({
                            quality: formatInfo.quality,
                            progressive: true,
                            mozjpeg: true
                        });
                        break;
                    case 'png':
                        sharpInstance = sharpInstance.png({
                            quality: formatInfo.quality,
                            compressionLevel: 9,
                            progressive: true
                        });
                        break;
                    case 'webp':
                        sharpInstance = sharpInstance.webp({
                            quality: formatInfo.quality,
                            effort: 6
                        });
                        break;
                }
                const processedImage = yield sharpInstance.toBuffer();
                yield promises_1.default.writeFile(fullPath, processedImage);
                results[sizeName] = `/documents/${relativePath}`;
            }
            return results;
        }
        else {
            // Single size processing (backward compatibility)
            const date = new Date();
            const formatInfo = getOptimalFormat(mimeType, 'original');
            const filename = `${(0, uuid_1.v4)()}.${formatInfo.extension}`;
            const relativePath = path_1.default.join(String(date.getFullYear()), String(date.getMonth() + 1).padStart(2, "0"), documentType, filename);
            const fullPath = path_1.default.join(DOCUMENT_PATH, relativePath);
            // Create directory structure if it doesn't exist
            yield promises_1.default.mkdir(path_1.default.dirname(fullPath), { recursive: true });
            // Process image with Sharp
            let sharpInstance = (0, sharp_1.default)(fileBuffer);
            // Apply format-specific compression
            switch (formatInfo.format) {
                case 'jpeg':
                    sharpInstance = sharpInstance.jpeg({
                        quality: formatInfo.quality,
                        progressive: true,
                        mozjpeg: true
                    });
                    break;
                case 'png':
                    sharpInstance = sharpInstance.png({
                        quality: formatInfo.quality,
                        compressionLevel: 9,
                        progressive: true
                    });
                    break;
                case 'webp':
                    sharpInstance = sharpInstance.webp({
                        quality: formatInfo.quality,
                        effort: 6
                    });
                    break;
            }
            const processedImage = yield sharpInstance.toBuffer();
            yield promises_1.default.writeFile(fullPath, processedImage);
            return `/documents/${relativePath}`;
        }
    }
    catch (error) {
        logger_1.logger.error("Error processing file:", error);
        throw error;
    }
});
// Process multiple files with concurrency control
const processFiles = (files_1, documentType_1, ...args_1) => __awaiter(void 0, [files_1, documentType_1, ...args_1], void 0, function* (files, documentType, generateMultipleSizes = true) {
    // Create concurrency limiter
    const limit = (0, p_limit_1.default)(MAX_CONCURRENT_UPLOADS);
    // Map files to limited concurrent promises
    const uploadPromises = files.map((file) => limit(() => processFile(file.buffer, documentType, file.mimetype, generateMultipleSizes)));
    // Execute all promises with concurrency limit
    return Promise.all(uploadPromises);
});
exports.processFiles = processFiles;
// Backward compatibility function for single size processing
const processFilesSingle = (files, documentType) => __awaiter(void 0, void 0, void 0, function* () {
    const results = yield (0, exports.processFiles)(files, documentType, false);
    return results;
});
exports.processFilesSingle = processFilesSingle;
// Stream upload for large files - updated implementation
const streamUploadFile = (file_1, documentType_1, ...args_1) => __awaiter(void 0, [file_1, documentType_1, ...args_1], void 0, function* (file, documentType, generateMultipleSizes = false) {
    try {
        // Use the main processFile function for consistency
        const result = yield processFile(file.buffer, documentType, file.mimetype, generateMultipleSizes);
        return result;
    }
    catch (error) {
        logger_1.logger.error("Error in stream upload:", error);
        throw new Error(`Failed to upload file: ${error.message}`);
    }
});
exports.streamUploadFile = streamUploadFile;
// Generate versions of an image at different sizes
const generateImageVersions = (sourcePath, filename) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const results = {};
        const fullSourcePath = path_1.default.join(DOCUMENT_PATH, sourcePath);
        // Process for each configured size
        for (const [size, dimensions] of Object.entries(IMAGE_CONFIGS)) {
            const targetFilename = `${path_1.default.parse(filename).name}-${size}${path_1.default.parse(filename).ext}`;
            const targetPath = path_1.default.join(UPLOAD_PATH, size, targetFilename);
            yield (0, sharp_1.default)(fullSourcePath)
                .resize(dimensions.width, dimensions.height, {
                fit: "inside",
                withoutEnlargement: true,
            })
                .toFile(targetPath);
            results[size] = `/uploads/${size}/${targetFilename}`;
        }
        return results;
    }
    catch (error) {
        logger_1.logger.error("Error generating image versions:", error);
        throw error;
    }
});
exports.generateImageVersions = generateImageVersions;
