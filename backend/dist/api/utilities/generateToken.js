"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const constants_1 = __importDefault(require("../constants"));
const generateToken = (res, user) => {
    return jsonwebtoken_1.default.sign({ userId: user._id, role: user.role, name: user.name, email: user.email }, constants_1.default.JWT_SECRET, {
        expiresIn: "30d",
    });
};
exports.generateToken = generateToken;
