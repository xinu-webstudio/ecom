import express from "express";
import { validateRequest } from "../middlewares/validateRequest.middleware";
import { isAdmin, isAuthenticated } from "../middlewares/auth.middleware";
import {
  getActiveConfig,
  getAllConfigs,
  getConfigById,
  createConfig,
  updateConfig,
  deleteConfig,
  getPointUsageSuggestions
} from "../controllers/pointUsageConfig.controller";

const router = express.Router();

// Public/User routes
// GET /point-usage/suggestions - Get point usage suggestions for an order
router.get(
  "/point-usage/suggestions",
  isAuthenticated,
  getPointUsageSuggestions
);

// Admin routes for configuration management
// GET /point-usage-config/active - Get active configuration
router.get(
  "/point-usage-config/active",
  isAuthenticated,
  isAdmin,
  getActiveConfig
);

// GET /point-usage-config - Get all configurations
router.get(
  "/point-usage-config",
  isAuthenticated,
  isAdmin,
  getAllConfigs
);

// GET /point-usage-config/:id - Get configuration by ID
router.get(
  "/point-usage-config/:id",
  isAuthenticated,
  isAdmin,
  getConfigById
);

// POST /point-usage-config - Create new configuration
router.post(
  "/point-usage-config",
  isAuthenticated,
  isAdmin,
  createConfig
);

// PUT /point-usage-config/:id - Update configuration
router.put(
  "/point-usage-config/:id",
  isAuthenticated,
  isAdmin,
  updateConfig
);

// PATCH /point-usage-config/:id - Partial update configuration
router.patch(
  "/point-usage-config/:id",
  isAuthenticated,
  isAdmin,
  updateConfig
);

// DELETE /point-usage-config/:id - Delete configuration
router.delete(
  "/point-usage-config/:id",
  isAuthenticated,
  isAdmin,
  deleteConfig
);

export default router;
