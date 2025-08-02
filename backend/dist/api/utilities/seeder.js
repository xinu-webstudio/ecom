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
exports.adminSeeder = void 0;
const logger_1 = require("../../utils/logger");
const constants_1 = __importDefault(require("../constants"));
const user_model_1 = require("../models/user.model");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
//* Create SUPERADMIN
const adminSeeder = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        //* Check if a default admin already exists
        const email = constants_1.default.SUPERADMIN.email;
        const password = constants_1.default.SUPERADMIN.password;
        if (email === "" || password === "") {
            logger_1.logger.error("Please set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASS in .env file");
            return;
        }
        logger_1.logger.info(email, "email");
        const existingAdmin = yield user_model_1.User.findOne({
            role: "superadmin",
        });
        if (existingAdmin) {
            logger_1.logger.info("Default admin user already exists.");
            return;
        }
        //* Create hashed password
        const hashedPassword = yield bcryptjs_1.default.hash(password, 10);
        //* Create the admin user
        const adminUser = new user_model_1.User({
            name: "SuperAdmin",
            role: constants_1.default.USERROLE.SUPERADMIN,
            isSuperAdmin: true,
            password: hashedPassword,
            email: email,
            gender: constants_1.default.GENDER.MALE,
        });
        yield adminUser.save();
        logger_1.logger.info("Default admin user created successfully.");
    }
    catch (error) {
        logger_1.logger.error("Error seeding admin user:", error);
    }
});
exports.adminSeeder = adminSeeder;
