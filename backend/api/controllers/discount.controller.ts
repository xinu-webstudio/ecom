import { Request, Response } from "express";
import mongoose from "mongoose";
import { DiscountRule } from "../models/discountRule.model";
import { OrderDiscount } from "../models/orderDiscount.model";
import { DiscountCalculationService } from "../services/discountCalculation.service";
import { formatResponse } from "../utilities/formatRes";


import constants from '../constants';

export const createDiscountRule = async (req: any, res: Response) => {
  try {
    const {
      name,
      description,
      type,
      discountType,
      discountValue,
      conditions,
      limitations,
      validity,
      priority
    } = req.body;
    console.log(req.user.userId,req.user)
    // Validate discount type
    if (!Object.values(constants.DISCOUNT_TYPE).includes(discountType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid discount type. Must be one of: ${Object.values(constants.DISCOUNT_TYPE).join(', ')}`
      });
    }

    // Validate rule type
    if (!Object.values(constants.DISCOUNT_RULE_TYPE).includes(type)) {
      return res.status(400).json({
        success: false,
        message: `Invalid rule type. Must be one of: ${Object.values(constants.DISCOUNT_RULE_TYPE).join(', ')}`
      });
    }

    // For free delivery discount type, validate that discountValue is 0
    if (discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY && discountValue !== 0) {
      return res.status(400).json({
        success: false,
        message: 'For free delivery discount type, discount value must be 0'
      });
    }

    // For first N orders, ensure orderCount is provided
    if (type === constants.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS && !conditions?.orderCount) {
      return res.status(400).json({
        success: false,
        message: 'Order count is required for first N orders discount type'
      });
    }

    // Create the discount rule
    const discountRule = await DiscountRule.create({
      name,
      description,
      type,
      discountType,
      discountValue,
      conditions,
      limitations,
      validity,
      priority: priority || 1,
      createdBy: req.user.userId
    });

    return res.status(201).json({
      success: true,
      data: discountRule
    });
  } catch (error:any) {
    console.error('Error creating discount rule:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create discount rule',
      error: error
    });
  }
};

export const getDiscountRules = async (req: Request, res: Response) => {
  try {
    const { type, isActive } = req.query;

    const query: any = {};

    if (type) {
      query.type = type;
    }

    if (isActive !== undefined) {
      query['validity.isActive'] = isActive === 'true';
    }

    const discountRules = await DiscountRule.find(query).sort({ priority: -1 });

    return res.status(200).json({
      success: true,
      count: discountRules.length,
      data: discountRules
    });
  } catch (error:any) {
    console.error('Error fetching discount rules:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch discount rules',
      error: error.message
    });
  }
};

export const getDiscountRuleById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount rule ID'
      });
    }

    const discountRule = await DiscountRule.findById(id);

    if (!discountRule) {
      return res.status(404).json({
        success: false,
        message: 'Discount rule not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: discountRule
    });
  } catch (error:any) {
    console.error('Error fetching discount rule:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch discount rule',
      error: error.message
    });
  }
};

export const updateDiscountRule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount rule ID'
      });
    }

    // For free delivery discount type, validate that discountValue is 0
    if (updateData.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY &&
        updateData.discountValue !== 0) {
      return res.status(400).json({
        success: false,
        message: 'For free delivery discount type, discount value must be 0'
      });
    }

    const discountRule = await DiscountRule.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!discountRule) {
      return res.status(404).json({
        success: false,
        message: 'Discount rule not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: discountRule
    });
  } catch (error:any) {
    console.error('Error updating discount rule:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update discount rule',
      error: error.message
    });
  }
};

export const deleteDiscountRule = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount rule ID'
      });
    }

    const discountRule = await DiscountRule.findByIdAndDelete(id);

    if (!discountRule) {
      return res.status(404).json({
        success: false,
        message: 'Discount rule not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Discount rule deleted successfully'
    });
  } catch (error:any) {
    console.error('Error deleting discount rule:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete discount rule',
      error: error.message
    });
  }
};

export const toggleDiscountRuleStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid discount rule ID'
      });
    }

    const discountRule = await DiscountRule.findById(id);

    if (!discountRule) {
      return res.status(404).json({
        success: false,
        message: 'Discount rule not found'
      });
    }

    // Toggle the active status
    discountRule.validity.isActive = !discountRule.validity.isActive;
    await discountRule.save();

    return res.status(200).json({
      success: true,
      message: `Discount rule ${discountRule.validity.isActive ? 'activated' : 'deactivated'} successfully`,
      data: discountRule
    });
  } catch (error:any) {
    console.error('Error toggling discount rule status:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to toggle discount rule status',
      error: error.message
    });
  }
};

export const calculateDiscount = async (req: any, res: Response) => {
  try {
    const { userId, orderValue, categories, products } = req.body;

    // If no userId provided, use the authenticated user's ID
    const userIdToUse = userId || req.user.userId?.toString() || req.user._id?.toString();

    if (!userIdToUse) {
      return formatResponse(res, 400, false, "User ID is required");
    }

    // Calculate applicable discounts
    const discountResult = await DiscountCalculationService.calculateDiscounts(
      userIdToUse,
      orderValue,
      categories,
      products
    );

    // Check if there's a free delivery discount
    let hasFreeDelivery = false;
    if (discountResult.bestDiscount &&
        discountResult.bestDiscount.rule.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY) {
      hasFreeDelivery = true;
    } else {
      // Check other applicable discounts for free delivery
      hasFreeDelivery = discountResult.applicableDiscounts.some(
        discount => discount.rule.discountType === constants.DISCOUNT_TYPE.FREE_DELIVERY
      );
    }

    // Add free delivery information to the response
    const responseData = {
      ...discountResult,
      hasFreeDelivery
    };

    formatResponse(res, 200, true, "Discount calculation successful", responseData);
  } catch (error: any) {
    console.error("Error calculating discount:", error);
    formatResponse(res, 500, false, "Failed to calculate discount", error.message);
  }
};

export const applyDiscount = async (req: any, res: Response) => {
  try {
    const { orderId, discountRuleId } = req.body;

    // Get the discount rule
    const discountRule = await DiscountRule.findById(discountRuleId);
    if (!discountRule) {
      return formatResponse(res, 404, false, "Discount rule not found");
    }

    // Check if discount is already applied to this order
    const existingDiscount = await OrderDiscount.findOne({
      order: orderId,
      discountRule: discountRuleId,
    });

    if (existingDiscount) {
      return formatResponse(res, 400, false, "Discount already applied to this order");
    }

    // Here you would typically recalculate and apply the discount
    // This is a simplified version - in practice, you'd want to integrate this with order processing

    formatResponse(res, 200, true, "Discount applied successfully");
  } catch (error: any) {
    console.error("Error applying discount:", error);
    formatResponse(res, 500, false, "Failed to apply discount", error.message);
  }
};

export const getOrderDiscounts = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;

    const discountSummary = await DiscountCalculationService.getOrderDiscountSummary(orderId);

    formatResponse(res, 200, true, "Order discounts fetched successfully", discountSummary);
  } catch (error: any) {
    console.error("Error fetching order discounts:", error);
    formatResponse(res, 500, false, "Failed to fetch order discounts", error.message);
  }
};

export const getDiscountStats = async (_req: Request, res: Response) => {
  try {
    const totalRules = await DiscountRule.countDocuments();
    const activeRules = await DiscountRule.countDocuments({ "validity.isActive": true });
    const totalDiscountsApplied = await OrderDiscount.countDocuments();
    
    const totalDiscountAmount = await OrderDiscount.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$calculatedDiscount" },
        },
      },
    ]);

    const stats = {
      totalRules,
      activeRules,
      inactiveRules: totalRules - activeRules,
      totalDiscountsApplied,
      totalDiscountAmount: totalDiscountAmount[0]?.totalAmount || 0,
    };

    formatResponse(res, 200, true, "Discount statistics fetched successfully", stats);
  } catch (error: any) {
    console.error("Error fetching discount stats:", error);
    formatResponse(res, 500, false, "Failed to fetch discount statistics", error.message);
  }
};
