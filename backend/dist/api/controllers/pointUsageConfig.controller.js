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
exports.getPointUsageSuggestions = exports.deleteConfig = exports.updateConfig = exports.createConfig = exports.getConfigById = exports.getAllConfigs = exports.getActiveConfig = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const formatRes_1 = require("../utilities/formatRes");
const pointUsageConfig_model_1 = require("../models/pointUsageConfig.model");
const loyaltyPointUsage_service_1 = require("../services/loyaltyPointUsage.service");
/**
 * Get active point usage configuration
 */
const getActiveConfig = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const config = yield pointUsageConfig_model_1.PointUsageConfig.getActiveConfig();
        if (!config) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "No active point usage configuration found");
        }
        (0, formatRes_1.formatResponse)(res, 200, true, "Active configuration retrieved successfully", {
            config
        });
    }
    catch (error) {
        console.error("Error getting active point usage configuration:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to retrieve active configuration", error.message);
    }
});
exports.getActiveConfig = getActiveConfig;
/**
 * Get all point usage configurations
 */
const getAllConfigs = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const configs = yield pointUsageConfig_model_1.PointUsageConfig.find().sort({ createdAt: -1 });
        (0, formatRes_1.formatResponse)(res, 200, true, "Configurations retrieved successfully", {
            configs,
            total: configs.length
        });
    }
    catch (error) {
        console.error("Error getting point usage configurations:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to retrieve configurations", error.message);
    }
});
exports.getAllConfigs = getAllConfigs;
/**
 * Get point usage configuration by ID
 */
const getConfigById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid configuration ID");
        }
        const config = yield pointUsageConfig_model_1.PointUsageConfig.findById(id);
        if (!config) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Configuration not found");
        }
        (0, formatRes_1.formatResponse)(res, 200, true, "Configuration retrieved successfully", {
            config
        });
    }
    catch (error) {
        console.error("Error getting point usage configuration:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to retrieve configuration", error.message);
    }
});
exports.getConfigById = getConfigById;
/**
 * Create new point usage configuration
 */
const createConfig = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const configData = req.body;
        const config = yield pointUsageConfig_model_1.PointUsageConfig.create(configData);
        (0, formatRes_1.formatResponse)(res, 201, true, "Configuration created successfully", {
            config
        });
    }
    catch (error) {
        console.error("Error creating point usage configuration:", error);
        if (error.code === 11000) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Only one active configuration can exist at a time");
        }
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to create configuration", error.message);
    }
});
exports.createConfig = createConfig;
/**
 * Update point usage configuration
 */
const updateConfig = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const updateData = req.body;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid configuration ID");
        }
        // If updating isEnabled to true, use save() to trigger pre-save hook
        if (updateData.isEnabled === true) {
            const config = yield pointUsageConfig_model_1.PointUsageConfig.findById(id);
            if (!config) {
                return (0, formatRes_1.formatResponse)(res, 404, false, "Configuration not found");
            }
            Object.assign(config, updateData);
            yield config.save();
            return (0, formatRes_1.formatResponse)(res, 200, true, "Configuration updated successfully", {
                config
            });
        }
        // For other updates, use findByIdAndUpdate
        const config = yield pointUsageConfig_model_1.PointUsageConfig.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
        if (!config) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Configuration not found");
        }
        (0, formatRes_1.formatResponse)(res, 200, true, "Configuration updated successfully", {
            config
        });
    }
    catch (error) {
        console.error("Error updating point usage configuration:", error);
        if (error.code === 11000) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Only one active configuration can exist at a time");
        }
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to update configuration", error.message);
    }
});
exports.updateConfig = updateConfig;
/**
 * Delete point usage configuration
 */
const deleteConfig = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid configuration ID");
        }
        const config = yield pointUsageConfig_model_1.PointUsageConfig.findByIdAndDelete(id);
        if (!config) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Configuration not found");
        }
        (0, formatRes_1.formatResponse)(res, 200, true, "Configuration deleted successfully", {
            deletedConfig: config
        });
    }
    catch (error) {
        console.error("Error deleting point usage configuration:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to delete configuration", error.message);
    }
});
exports.deleteConfig = deleteConfig;
/**
 * Get point usage suggestions for an order
 */
const getPointUsageSuggestions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.id;
        const { orderAmount } = req.query;
        if (!orderAmount || isNaN(Number(orderAmount))) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Valid order amount is required");
        }
        const suggestions = yield loyaltyPointUsage_service_1.LoyaltyPointUsageService.getPointUsageSuggestions(userId, Number(orderAmount));
        (0, formatRes_1.formatResponse)(res, 200, true, "Point usage suggestions retrieved successfully", {
            suggestions,
            orderAmount: Number(orderAmount)
        });
    }
    catch (error) {
        console.error("Error getting point usage suggestions:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to retrieve suggestions", error.message);
    }
});
exports.getPointUsageSuggestions = getPointUsageSuggestions;
