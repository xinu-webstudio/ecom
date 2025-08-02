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
exports.getDiscountStats = exports.getOrderDiscounts = exports.applyDiscount = exports.calculateDiscount = exports.toggleDiscountRuleStatus = exports.deleteDiscountRule = exports.updateDiscountRule = exports.getDiscountRuleById = exports.getDiscountRules = exports.createDiscountRule = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const discountRule_model_1 = require("../models/discountRule.model");
const orderDiscount_model_1 = require("../models/orderDiscount.model");
const discountCalculation_service_1 = require("../services/discountCalculation.service");
const formatRes_1 = require("../utilities/formatRes");
const constants_1 = __importDefault(require("../constants"));
const createDiscountRule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, description, type, discountType, discountValue, conditions, limitations, validity, priority } = req.body;
        console.log(req.user.userId, req.user);
        // Validate discount type
        if (!Object.values(constants_1.default.DISCOUNT_TYPE).includes(discountType)) {
            return res.status(400).json({
                success: false,
                message: `Invalid discount type. Must be one of: ${Object.values(constants_1.default.DISCOUNT_TYPE).join(', ')}`
            });
        }
        // Validate rule type
        if (!Object.values(constants_1.default.DISCOUNT_RULE_TYPE).includes(type)) {
            return res.status(400).json({
                success: false,
                message: `Invalid rule type. Must be one of: ${Object.values(constants_1.default.DISCOUNT_RULE_TYPE).join(', ')}`
            });
        }
        // For free delivery discount type, validate that discountValue is 0
        if (discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY && discountValue !== 0) {
            return res.status(400).json({
                success: false,
                message: 'For free delivery discount type, discount value must be 0'
            });
        }
        // For first N orders, ensure orderCount is provided
        if (type === constants_1.default.DISCOUNT_RULE_TYPE.FIRST_N_ORDERS && !(conditions === null || conditions === void 0 ? void 0 : conditions.orderCount)) {
            return res.status(400).json({
                success: false,
                message: 'Order count is required for first N orders discount type'
            });
        }
        // Create the discount rule
        const discountRule = yield discountRule_model_1.DiscountRule.create({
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
    }
    catch (error) {
        console.error('Error creating discount rule:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to create discount rule',
            error: error
        });
    }
});
exports.createDiscountRule = createDiscountRule;
const getDiscountRules = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { type, isActive } = req.query;
        const query = {};
        if (type) {
            query.type = type;
        }
        if (isActive !== undefined) {
            query['validity.isActive'] = isActive === 'true';
        }
        const discountRules = yield discountRule_model_1.DiscountRule.find(query).sort({ priority: -1 });
        return res.status(200).json({
            success: true,
            count: discountRules.length,
            data: discountRules
        });
    }
    catch (error) {
        console.error('Error fetching discount rules:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch discount rules',
            error: error.message
        });
    }
});
exports.getDiscountRules = getDiscountRules;
const getDiscountRuleById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid discount rule ID'
            });
        }
        const discountRule = yield discountRule_model_1.DiscountRule.findById(id);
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
    }
    catch (error) {
        console.error('Error fetching discount rule:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch discount rule',
            error: error.message
        });
    }
});
exports.getDiscountRuleById = getDiscountRuleById;
const updateDiscountRule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const updateData = req.body;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid discount rule ID'
            });
        }
        // For free delivery discount type, validate that discountValue is 0
        if (updateData.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY &&
            updateData.discountValue !== 0) {
            return res.status(400).json({
                success: false,
                message: 'For free delivery discount type, discount value must be 0'
            });
        }
        const discountRule = yield discountRule_model_1.DiscountRule.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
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
    }
    catch (error) {
        console.error('Error updating discount rule:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to update discount rule',
            error: error.message
        });
    }
});
exports.updateDiscountRule = updateDiscountRule;
const deleteDiscountRule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid discount rule ID'
            });
        }
        const discountRule = yield discountRule_model_1.DiscountRule.findByIdAndDelete(id);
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
    }
    catch (error) {
        console.error('Error deleting discount rule:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to delete discount rule',
            error: error.message
        });
    }
});
exports.deleteDiscountRule = deleteDiscountRule;
const toggleDiscountRuleStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid discount rule ID'
            });
        }
        const discountRule = yield discountRule_model_1.DiscountRule.findById(id);
        if (!discountRule) {
            return res.status(404).json({
                success: false,
                message: 'Discount rule not found'
            });
        }
        // Toggle the active status
        discountRule.validity.isActive = !discountRule.validity.isActive;
        yield discountRule.save();
        return res.status(200).json({
            success: true,
            message: `Discount rule ${discountRule.validity.isActive ? 'activated' : 'deactivated'} successfully`,
            data: discountRule
        });
    }
    catch (error) {
        console.error('Error toggling discount rule status:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to toggle discount rule status',
            error: error.message
        });
    }
});
exports.toggleDiscountRuleStatus = toggleDiscountRuleStatus;
const calculateDiscount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { userId, orderValue, categories, products } = req.body;
        // If no userId provided, use the authenticated user's ID
        const userIdToUse = userId || ((_a = req.user.userId) === null || _a === void 0 ? void 0 : _a.toString()) || ((_b = req.user._id) === null || _b === void 0 ? void 0 : _b.toString());
        if (!userIdToUse) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "User ID is required");
        }
        // Calculate applicable discounts
        const discountResult = yield discountCalculation_service_1.DiscountCalculationService.calculateDiscounts(userIdToUse, orderValue, categories, products);
        // Check if there's a free delivery discount
        let hasFreeDelivery = false;
        if (discountResult.bestDiscount &&
            discountResult.bestDiscount.rule.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY) {
            hasFreeDelivery = true;
        }
        else {
            // Check other applicable discounts for free delivery
            hasFreeDelivery = discountResult.applicableDiscounts.some(discount => discount.rule.discountType === constants_1.default.DISCOUNT_TYPE.FREE_DELIVERY);
        }
        // Add free delivery information to the response
        const responseData = Object.assign(Object.assign({}, discountResult), { hasFreeDelivery });
        (0, formatRes_1.formatResponse)(res, 200, true, "Discount calculation successful", responseData);
    }
    catch (error) {
        console.error("Error calculating discount:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to calculate discount", error.message);
    }
});
exports.calculateDiscount = calculateDiscount;
const applyDiscount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { orderId, discountRuleId } = req.body;
        // Get the discount rule
        const discountRule = yield discountRule_model_1.DiscountRule.findById(discountRuleId);
        if (!discountRule) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Discount rule not found");
        }
        // Check if discount is already applied to this order
        const existingDiscount = yield orderDiscount_model_1.OrderDiscount.findOne({
            order: orderId,
            discountRule: discountRuleId,
        });
        if (existingDiscount) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Discount already applied to this order");
        }
        // Here you would typically recalculate and apply the discount
        // This is a simplified version - in practice, you'd want to integrate this with order processing
        (0, formatRes_1.formatResponse)(res, 200, true, "Discount applied successfully");
    }
    catch (error) {
        console.error("Error applying discount:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to apply discount", error.message);
    }
});
exports.applyDiscount = applyDiscount;
const getOrderDiscounts = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { orderId } = req.params;
        const discountSummary = yield discountCalculation_service_1.DiscountCalculationService.getOrderDiscountSummary(orderId);
        (0, formatRes_1.formatResponse)(res, 200, true, "Order discounts fetched successfully", discountSummary);
    }
    catch (error) {
        console.error("Error fetching order discounts:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to fetch order discounts", error.message);
    }
});
exports.getOrderDiscounts = getOrderDiscounts;
const getDiscountStats = (_req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const totalRules = yield discountRule_model_1.DiscountRule.countDocuments();
        const activeRules = yield discountRule_model_1.DiscountRule.countDocuments({ "validity.isActive": true });
        const totalDiscountsApplied = yield orderDiscount_model_1.OrderDiscount.countDocuments();
        const totalDiscountAmount = yield orderDiscount_model_1.OrderDiscount.aggregate([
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
            totalDiscountAmount: ((_a = totalDiscountAmount[0]) === null || _a === void 0 ? void 0 : _a.totalAmount) || 0,
        };
        (0, formatRes_1.formatResponse)(res, 200, true, "Discount statistics fetched successfully", stats);
    }
    catch (error) {
        console.error("Error fetching discount stats:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to fetch discount statistics", error.message);
    }
});
exports.getDiscountStats = getDiscountStats;
