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
exports.cleanupUploadedFilesOnError = exports.processMultiSizeFiles = exports.processFilesMiddleware = exports.processNestedFiles = exports.deleteFile = void 0;
// Delete a file by its URL
const multer_1 = require("./multer");
const deleteFile = (fileUrl) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!fileUrl)
            return;
        // Convert URL to filesystem path
        const relativePath = fileUrl.replace("/documents/", "");
        const fullPath = path_1.default.join(process.cwd(), "public", "documents", relativePath);
        // Check if the file exists before deleting
        try {
            yield promises_1.default.access(fullPath);
            yield promises_1.default.unlink(fullPath);
        }
        catch (err) {
            if (err.code === "ENOENT") {
                return;
            }
        }
    }
    catch (err) {
        console.error("Error deleting file:", err);
        throw err;
    }
});
exports.deleteFile = deleteFile;
const path_1 = __importDefault(require("path"));
const promises_1 = __importDefault(require("fs/promises"));
const lodash_1 = require("lodash");
const parseNestedField = (fieldName) => {
    const match = fieldName.match(/^(\w+)\[(\d+)\]\[(\w+)\]$/);
    if (match) {
        return {
            isNested: true,
            parent: match[1],
            index: parseInt(match[2]),
            child: match[3],
        };
    }
    return { isNested: false };
};
const processNestedFiles = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.files || !Array.isArray(req.files))
            return next();
        const filesMap = {};
        for (const file of req.files) {
            if (!filesMap[file.fieldname]) {
                filesMap[file.fieldname] = [];
            }
            filesMap[file.fieldname].push(file);
        }
        const processedData = {};
        for (const [fieldName, files] of Object.entries(filesMap)) {
            const docType = req.url
                .split("/")
                .filter((segment) => segment && !/^[a-f\d]{24}$/i.test(segment))
                .join("");
            const results = yield (0, multer_1.processFiles)(files.map((file) => ({
                buffer: file.buffer,
                mimetype: file.mimetype,
            })), docType, false // Generate single size only
            );
            // Handle single URLs only
            results.forEach((result) => {
                if (typeof result === "string") {
                    // Single URL
                    if (req.trackUploadedFile)
                        req.trackUploadedFile(result);
                }
            });
            // Handle array notation in fieldname (e.g., "subCategories[0][images]")
            const matches = fieldName.match(/^([^\[]+)(?:\[(\d+)\])?\[([^\]]+)\]$/);
            if (matches) {
                const [, parent, index, child] = matches;
                if (index !== undefined) {
                    // Handle nested array fields
                    if (!processedData[parent]) {
                        processedData[parent] = [];
                    }
                    if (!processedData[parent][parseInt(index)]) {
                        processedData[parent][parseInt(index)] = {};
                    }
                    processedData[parent][parseInt(index)][child] = results;
                }
                else {
                    // Handle nested object fields
                    if (!processedData[parent]) {
                        processedData[parent] = {};
                    }
                    processedData[parent][child] = results;
                }
            }
            else {
                // Handle flat fields
                processedData[fieldName] = results;
            }
        }
        // Merge processed data with existing body
        req.body = (0, lodash_1.merge)({}, req.body, processedData);
        next();
    }
    catch (error) {
        next(error);
    }
});
exports.processNestedFiles = processNestedFiles;
const processFilesMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // If no files are uploaded, skip processing
        if (!req.files || !Array.isArray(req.files))
            return next();
        // Group files by field name
        const filesMap = {};
        for (const file of req.files) {
            if (!filesMap[file.fieldname]) {
                filesMap[file.fieldname] = [];
            }
            filesMap[file.fieldname].push(file);
        }
        // Object to hold processed data
        const processedData = {};
        // Process each field
        for (const [fieldName, files] of Object.entries(filesMap)) {
            const parsed = parseNestedField(fieldName);
            const segments = req.url
                .split("/")
                .filter((segment) => segment && !/^[a-f\d]{24}$/i.test(segment));
            let docType = "";
            segments.forEach((segment) => {
                docType += segment;
            });
            // Process files and get URLs (using single size for backward compatibility)
            const results = yield (0, multer_1.processFiles)(files.map((file) => ({ buffer: file.buffer, mimetype: file.mimetype })), docType, false // Single size for backward compatibility
            );
            // Convert results to simple URLs for backward compatibility
            const urls = results.map((result) => {
                if (typeof result === "string") {
                    return result;
                }
                else {
                    // For multi-size objects, return the original size URL
                    return result.original || Object.values(result)[0];
                }
            });
            // Attach URLs to processedData
            if (parsed.isNested && parsed.parent) {
                // Create the nested structure
                const nestedStructure = {
                    [parsed.parent]: [
                        {
                            [parsed.child]: urls,
                        },
                    ],
                };
                // Merge the nested structure into processedData
                (0, lodash_1.merge)(processedData, nestedStructure);
            }
            else {
                // For top-level fields, check if the field is an array
                if (files.length === 1) {
                    // If there's only one file, save it directly (not in an array)
                    processedData[fieldName] = urls[0];
                }
                else {
                    // If there are multiple files, save them in an array
                    processedData[fieldName] = urls;
                }
            }
        }
        // Merge processedData into req.body
        req.body = (0, lodash_1.merge)(req.body, processedData);
        next();
    }
    catch (error) {
        next(error);
    }
});
exports.processFilesMiddleware = processFilesMiddleware;
// Middleware for single-size image processing (formerly multi-size)
const processMultiSizeFiles = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // If no files are uploaded, skip processing
        if (!req.files || !Array.isArray(req.files))
            return next();
        // Group files by field name
        const filesMap = {};
        for (const file of req.files) {
            if (!filesMap[file.fieldname]) {
                filesMap[file.fieldname] = [];
            }
            filesMap[file.fieldname].push(file);
        }
        // Object to hold processed data
        const processedData = {};
        // Process each field
        for (const [fieldName, files] of Object.entries(filesMap)) {
            const segments = req.url
                .split("/")
                .filter((segment) => segment && !/^[a-f\d]{24}$/i.test(segment));
            let docType = "";
            segments.forEach((segment) => {
                docType += segment;
            });
            // Process files and get single-size URLs
            const results = yield (0, multer_1.processFiles)(files.map((file) => ({ buffer: file.buffer, mimetype: file.mimetype })), docType, false // Generate single size only
            );
            // Track uploaded files for cleanup
            results.forEach((result) => {
                if (typeof result === "string") {
                    if (req.trackUploadedFile)
                        req.trackUploadedFile(result);
                }
            });
            // For single-size processing, return the results
            if (files.length === 1) {
                processedData[fieldName] = results[0];
            }
            else {
                processedData[fieldName] = results;
            }
        }
        // Merge processedData into req.body
        req.body = (0, lodash_1.merge)(req.body, processedData);
        next();
    }
    catch (error) {
        next(error);
    }
});
exports.processMultiSizeFiles = processMultiSizeFiles;
const cleanupUploadedFilesOnError = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    // Array to store the URLs of the uploaded files
    const uploadedFiles = [];
    // Function to add a file URL to the uploadedFiles array
    const trackUploadedFile = (fileUrl) => {
        uploadedFiles.push(fileUrl);
    };
    // Function to delete all tracked files
    const deleteUploadedFiles = () => __awaiter(void 0, void 0, void 0, function* () {
        for (const fileUrl of uploadedFiles) {
            try {
                yield (0, exports.deleteFile)(fileUrl);
            }
            catch (err) {
                console.error(`Error deleting file ${fileUrl}:`, err);
            }
        }
    });
    // Attach the trackUploadedFile function to the request object
    req.trackUploadedFile = trackUploadedFile;
    // Override the res.send method to delete files if an error occurs
    const originalSend = res.send;
    res.send = function (body) {
        if (res.statusCode >= 400) {
            // If the response status code indicates an error, delete the uploaded files
            deleteUploadedFiles().catch((err) => {
                console.error("Error during cleanup of uploaded files:", err);
            });
        }
        return originalSend.call(this, body);
    };
    // Handle errors in the middleware chain
    try {
        next();
        return;
    }
    catch (error) {
        // If an error occurs, delete the uploaded files
        yield deleteUploadedFiles();
        next(error);
    }
});
exports.cleanupUploadedFilesOnError = cleanupUploadedFilesOnError;
