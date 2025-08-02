"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const pointUsageConfig_controller_1 = require("../controllers/pointUsageConfig.controller");
const router = express_1.default.Router();
// Public/User routes
// GET /point-usage/suggestions - Get point usage suggestions for an order
router.get("/point-usage/suggestions", auth_middleware_1.isAuthenticated, pointUsageConfig_controller_1.getPointUsageSuggestions);
// Admin routes for configuration management
// GET /point-usage-config/active - Get active configuration
router.get("/point-usage-config/active", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, pointUsageConfig_controller_1.getActiveConfig);
// GET /point-usage-config - Get all configurations
router.get("/point-usage-config", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, pointUsageConfig_controller_1.getAllConfigs);
// GET /point-usage-config/:id - Get configuration by ID
router.get("/point-usage-config/:id", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, pointUsageConfig_controller_1.getConfigById);
// POST /point-usage-config - Create new configuration
router.post("/point-usage-config", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, pointUsageConfig_controller_1.createConfig);
// PUT /point-usage-config/:id - Update configuration
router.put("/point-usage-config/:id", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, pointUsageConfig_controller_1.updateConfig);
// PATCH /point-usage-config/:id - Partial update configuration
router.patch("/point-usage-config/:id", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, pointUsageConfig_controller_1.updateConfig);
// DELETE /point-usage-config/:id - Delete configuration
router.delete("/point-usage-config/:id", auth_middleware_1.isAuthenticated, auth_middleware_1.isAdmin, pointUsageConfig_controller_1.deleteConfig);
exports.default = router;
