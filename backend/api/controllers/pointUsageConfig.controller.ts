import { Request, Response } from "express";
import mongoose from "mongoose";
import { formatResponse } from "../utilities/formatRes";
import { PointUsageConfig } from "../models/pointUsageConfig.model";
import { LoyaltyPointUsageService } from "../services/loyaltyPointUsage.service";
import { IUser } from "../models/user.model";

interface AuthRequest extends Request {
  id: string;
  user: Partial<IUser>;
}

/**
 * Get active point usage configuration
 */
export const getActiveConfig = async (req: AuthRequest, res: Response) => {
  try {
    const config = await PointUsageConfig.getActiveConfig();
    
    if (!config) {
      return formatResponse(res, 404, false, "No active point usage configuration found");
    }

    formatResponse(res, 200, true, "Active configuration retrieved successfully", {
      config
    });
  } catch (error: any) {
    console.error("Error getting active point usage configuration:", error);
    formatResponse(res, 500, false, "Failed to retrieve active configuration", error.message);
  }
};

/**
 * Get all point usage configurations
 */
export const getAllConfigs = async (req: AuthRequest, res: Response) => {
  try {
    const configs = await PointUsageConfig.find().sort({ createdAt: -1 });

    formatResponse(res, 200, true, "Configurations retrieved successfully", {
      configs,
      total: configs.length
    });
  } catch (error: any) {
    console.error("Error getting point usage configurations:", error);
    formatResponse(res, 500, false, "Failed to retrieve configurations", error.message);
  }
};

/**
 * Get point usage configuration by ID
 */
export const getConfigById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return formatResponse(res, 400, false, "Invalid configuration ID");
    }

    const config = await PointUsageConfig.findById(id);

    if (!config) {
      return formatResponse(res, 404, false, "Configuration not found");
    }

    formatResponse(res, 200, true, "Configuration retrieved successfully", {
      config
    });
  } catch (error: any) {
    console.error("Error getting point usage configuration:", error);
    formatResponse(res, 500, false, "Failed to retrieve configuration", error.message);
  }
};

/**
 * Create new point usage configuration
 */
export const createConfig = async (req: AuthRequest, res: Response) => {
  try {
    const configData = req.body;

    const config = await PointUsageConfig.create(configData);

    formatResponse(res, 201, true, "Configuration created successfully", {
      config
    });
  } catch (error: any) {
    console.error("Error creating point usage configuration:", error);
    
    if (error.code === 11000) {
      return formatResponse(res, 400, false, "Only one active configuration can exist at a time");
    }
    
    formatResponse(res, 500, false, "Failed to create configuration", error.message);
  }
};

/**
 * Update point usage configuration
 */
export const updateConfig = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return formatResponse(res, 400, false, "Invalid configuration ID");
    }

    // If updating isEnabled to true, use save() to trigger pre-save hook
    if (updateData.isEnabled === true) {
      const config = await PointUsageConfig.findById(id);
      if (!config) {
        return formatResponse(res, 404, false, "Configuration not found");
      }

      Object.assign(config, updateData);
      await config.save();

      return formatResponse(res, 200, true, "Configuration updated successfully", {
        config
      });
    }

    // For other updates, use findByIdAndUpdate
    const config = await PointUsageConfig.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!config) {
      return formatResponse(res, 404, false, "Configuration not found");
    }

    formatResponse(res, 200, true, "Configuration updated successfully", {
      config
    });
  } catch (error: any) {
    console.error("Error updating point usage configuration:", error);
    
    if (error.code === 11000) {
      return formatResponse(res, 400, false, "Only one active configuration can exist at a time");
    }
    
    formatResponse(res, 500, false, "Failed to update configuration", error.message);
  }
};

/**
 * Delete point usage configuration
 */
export const deleteConfig = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return formatResponse(res, 400, false, "Invalid configuration ID");
    }

    const config = await PointUsageConfig.findByIdAndDelete(id);

    if (!config) {
      return formatResponse(res, 404, false, "Configuration not found");
    }

    formatResponse(res, 200, true, "Configuration deleted successfully", {
      deletedConfig: config
    });
  } catch (error: any) {
    console.error("Error deleting point usage configuration:", error);
    formatResponse(res, 500, false, "Failed to delete configuration", error.message);
  }
};

/**
 * Get point usage suggestions for an order
 */
export const getPointUsageSuggestions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.id;
    const { orderAmount } = req.query;

    if (!orderAmount || isNaN(Number(orderAmount))) {
      return formatResponse(res, 400, false, "Valid order amount is required");
    }

    const suggestions = await LoyaltyPointUsageService.getPointUsageSuggestions(
      userId,
      Number(orderAmount)
    );

    formatResponse(res, 200, true, "Point usage suggestions retrieved successfully", {
      suggestions,
      orderAmount: Number(orderAmount)
    });
  } catch (error: any) {
    console.error("Error getting point usage suggestions:", error);
    formatResponse(res, 500, false, "Failed to retrieve suggestions", error.message);
  }
};
