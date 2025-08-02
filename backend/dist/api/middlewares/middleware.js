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
exports.configureMiddleware = void 0;
const morgan_1 = __importDefault(require("morgan"));
const express_1 = __importDefault(require("express"));
const body_parser_1 = __importDefault(require("body-parser"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const helmet_1 = __importDefault(require("helmet"));
const cors_1 = __importDefault(require("cors"));
const fileHandler_1 = require("../utilities/fileHandler");
const node_cron_1 = __importDefault(require("node-cron"));
const user_model_1 = require("../models/user.model");
const configureMiddleware = (app) => {
    const corsOption = {
        origin: [
            'http://localhost:3000',
            'http://localhost:5173',
            'http://127.0.0.1:3000',
            '*',
        ],
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
        credentials: true,
    };
    app.use((0, cors_1.default)(corsOption));
    // Debug middleware to log all requests
    app.use((req, res, next) => {
        console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
        console.log('Headers:', req.headers);
        next();
    });
    app.use(body_parser_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    app.use(express_1.default.json());
    app.use((0, cookie_parser_1.default)());
    //ass dot env config
    //* Logging middleware
    const environment = process.env.NODE_ENV || 'development';
    app.use((0, morgan_1.default)(environment === 'development' ? 'dev' : 'combined'));
    //* Body parsing middleware
    app.use(express_1.default.urlencoded({ extended: false }));
    app.use(express_1.default.json());
    app.use(fileHandler_1.cleanupUploadedFilesOnError);
    //* Security middleware
    app.use(helmet_1.default.frameguard());
    app.use(helmet_1.default.xssFilter());
    app.use(helmet_1.default.noSniff());
    app.use(helmet_1.default.hsts({
        maxAge: 7776000000,
        includeSubDomains: true,
    }));
    app.use(helmet_1.default.hidePoweredBy());
    // Schedule a job to run every day at midnight
    node_cron_1.default.schedule('0 0 * * *', () => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const now = new Date();
            // Find users whose deleteAt timestamp is in the past
            const usersToDelete = yield user_model_1.User.find({ deleteAt: { $lte: now } });
            // Delete those users
            for (const user of usersToDelete) {
                yield user_model_1.User.findByIdAndDelete(user._id);
                console.log(`User ${user._id} deleted.`);
            }
        }
        catch (error) {
            console.error('Error deleting users:', error);
        }
    }));
};
exports.configureMiddleware = configureMiddleware;
