"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatResponse = void 0;
const zod_1 = require("zod");
const mongoose_1 = __importDefault(require("mongoose"));
const formatResponse = (res, statusCode, success, message, data) => {
    const responseData = {
        success,
        message,
    };
    let status = statusCode;
    if (data) {
        if (success) {
            responseData.data = data;
        }
        else {
            if (data instanceof zod_1.ZodError) {
                responseData.message = "Validation error";
                status = 400;
            }
            else if (data instanceof mongoose_1.default.Error.ValidationError) {
                responseData.message = "Validation error";
                status = 400;
            }
            else if (data.code === 11000) {
                status = 400;
            }
            responseData.error = formatErrors(data);
            if (status === 500) {
                console.error(data);
                if (process.env.NODE_ENV === "production") {
                    responseData.error = "An unknown error occurred";
                }
            }
        }
    }
    res.status(status).json(responseData);
};
exports.formatResponse = formatResponse;
const formatErrors = (error) => {
    if (error instanceof zod_1.ZodError) {
        return error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
        }));
    }
    //duplicate error of mongo unique true
    if (error.code === 11000) {
        //also show what is duplicate
        return [{ message: "Duplicate entry: " + JSON.stringify(error.keyValue) }];
    }
    if (error instanceof Error) {
        return [{ message: error.message }];
    }
    return [{ message: "An unknown error occurred" }];
};
