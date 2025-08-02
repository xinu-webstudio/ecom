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
const axios_1 = __importDefault(require("axios"));
const formatRes_1 = require("../utilities/formatRes");
const createModelRoute_1 = __importDefault(require("../utilities/createModelRoute"));
const order_model_1 = require("../models/order.model");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const multer_1 = require("../utilities/multer");
const fileHandler_1 = require("../utilities/fileHandler");
const router = (0, createModelRoute_1.default)('/order', order_model_1.Order, {
    create: [
        auth_middleware_1.isAuthenticated,
        multer_1.upload.any(),
        fileHandler_1.processNestedFiles
    ],
    update: [
        auth_middleware_1.isAuthenticated,
        multer_1.upload.any(),
        fileHandler_1.processNestedFiles
    ],
    delete: [
        auth_middleware_1.isAuthenticated
    ]
});
// Constants
const ORS_API_KEY = process.env.ORS_API_KEY || "5b3ce3597851110001cf6248648b24a586a84a30b26466c61b58570b"; // Better to use environment variable
const ORS_BASE_URL = "https://api.openrouteservice.org/v2/matrix/driving-car";
// OpenRouteService distance calculation
function getDistance(start, end) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const response = yield axios_1.default.post(ORS_BASE_URL, {
                locations: [
                    [start.longitude, start.latitude],
                    [end.longitude, end.latitude]
                ],
                metrics: ["distance"],
                units: "km"
            }, {
                headers: {
                    'Authorization': ORS_API_KEY,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            return response.data;
        }
        catch (error) {
            throw error;
        }
    });
}
// Validation middleware
const validateCoordinates = (req, res, next) => {
    const { start, end } = req.body;
    // Validate presence of coordinates
    if (!start || !end) {
        (0, formatRes_1.formatResponse)(res, 400, false, "Missing coordinates", null);
        return;
    }
    // Validate coordinate values
    const isValidCoordinate = (coord) => {
        return coord.latitude >= -90 && coord.latitude <= 90 &&
            coord.longitude >= -180 && coord.longitude <= 180;
    };
    if (!isValidCoordinate(start) || !isValidCoordinate(end)) {
        (0, formatRes_1.formatResponse)(res, 400, false, "Invalid coordinates", null);
        return;
    }
    next();
};
// Distance endpoint
router.post('/distance', auth_middleware_1.isAuthenticated, validateCoordinates, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.body;
        const distance = yield getDistance(start, end);
        (0, formatRes_1.formatResponse)(res, 200, true, "Distance calculated successfully", {
            distance,
            units: 'meters'
        });
    }
    catch (error) {
        console.error("Error calculating distance:", error);
        if (error instanceof Error) {
            (0, formatRes_1.formatResponse)(res, 500, false, error.message, null);
        }
        else {
            (0, formatRes_1.formatResponse)(res, 500, false, "An unexpected error occurred", null);
        }
    }
}));
// Endpoint to update delivery status
router.patch('/order/:id/delivery-status', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const { deliveryStatus } = req.body;
        // Validate delivery status
        const validStatuses = ['unassigned', 'pending', 'pickedUp', 'assigned', 'inProgress', 'rejected', 'completed'];
        if (!validStatuses.includes(deliveryStatus)) {
            return (0, formatRes_1.formatResponse)(res, 400, false, "Invalid delivery status", null);
        }
        // Update the order
        const updatedOrder = yield order_model_1.Order.findByIdAndUpdate(id, { deliveryStatus }, { new: true, runValidators: true }).populate('customer deliveryPerson orderedProducts.product');
        if (!updatedOrder) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Order not found", null);
        }
        (0, formatRes_1.formatResponse)(res, 200, true, "Delivery status updated successfully", updatedOrder);
    }
    catch (error) {
        console.error("Error updating delivery status:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to update delivery status", error);
    }
}));
// Endpoint to mark order as picked up (this will trigger inventory reduction)
router.patch('/order/:id/pickup', auth_middleware_1.isAuthenticated, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const pickupDate = new Date().toISOString();
        // Update the order with pickup date and ensure it's assigned
        const updatedOrder = yield order_model_1.Order.findByIdAndUpdate(id, {
            orderStatus: 'assigned',
            'orderTimeline.pickUp': pickupDate
        }, { new: true, runValidators: true }).populate('customer deliveryPerson orderedProducts.product');
        if (!updatedOrder) {
            return (0, formatRes_1.formatResponse)(res, 404, false, "Order not found", null);
        }
        (0, formatRes_1.formatResponse)(res, 200, true, "Order marked as picked up successfully", {
            order: updatedOrder,
            pickupDate: pickupDate,
            message: "Inventory has been reduced for picked up items"
        });
    }
    catch (error) {
        console.error("Error marking order as picked up:", error);
        (0, formatRes_1.formatResponse)(res, 500, false, "Failed to mark order as picked up", error);
    }
}));
exports.default = router;
