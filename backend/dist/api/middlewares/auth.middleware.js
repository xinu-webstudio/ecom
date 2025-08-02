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
exports.isVendor = exports.isSuperAdmin = exports.isAdmin = exports.isAuthenticated = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const formatRes_1 = require("../utilities/formatRes");
const constants_1 = __importDefault(require("../constants"));
const isAuthenticated = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        // const token = req.cookies.token;
        const token = (_a = req.headers.authorization) === null || _a === void 0 ? void 0 : _a.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "User not authenticated",
            });
        }
        const decode = jsonwebtoken_1.default.verify(token, constants_1.default.JWT_SECRET);
        if (!decode) {
            return res.status(401).json({
                success: false,
                message: "Invalid token",
            });
        }
        req.id = decode.userId;
        req.user = decode;
        next();
    }
    catch (error) {
        // If JWT verification fails, return 401 instead of 500
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError || error instanceof jsonwebtoken_1.default.TokenExpiredError || error instanceof jsonwebtoken_1.default.NotBeforeError) {
            return res.status(401).json({
                success: false,
                message: "Invalid token",
            });
        }
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.isAuthenticated = isAuthenticated;
const isAdmin = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (req.user.role !== constants_1.default.USERROLE.SUPERADMIN &&
            req.user.role !== constants_1.default.USERROLE.ADMIN) {
            (0, formatRes_1.formatResponse)(res, 403, false, "Unauthorized access");
            return;
        }
        next();
    }
    catch (error) {
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
    }
});
exports.isAdmin = isAdmin;
const isSuperAdmin = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (req.user.role !== constants_1.default.USERROLE.SUPERADMIN) {
            (0, formatRes_1.formatResponse)(res, 403, false, "Unauthorized access");
            return;
        }
        next();
    }
    catch (error) {
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.isSuperAdmin = isSuperAdmin;
const isVendor = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (req.user.role !== constants_1.default.USERROLE.VENDOR) {
            (0, formatRes_1.formatResponse)(res, 403, false, "Unauthorized access");
            return;
        }
        next();
    }
    catch (error) {
        (0, formatRes_1.formatResponse)(res, 500, false, "Internal server error", error);
        return;
    }
});
exports.isVendor = isVendor;
