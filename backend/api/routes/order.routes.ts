import axios from "axios";
import { formatResponse } from "../utilities/formatRes";
import { Request, Response } from 'express';
import createModelRoutes from "../utilities/createModelRoute";
import { Order } from "../models/order.model";
import {isAuthenticated} from "../middlewares/auth.middleware";
import {upload} from "../utilities/multer";
import {processNestedFiles} from "../utilities/fileHandler";

const router=createModelRoutes('/order',Order,{
  create:[
    isAuthenticated,
      upload.any(),
      processNestedFiles
  ],
  update:[
      isAuthenticated,
      upload.any(),
      processNestedFiles
  ],
  delete:[
      isAuthenticated
  ]
})

// Types
interface Coordinate {
    latitude: number;
    longitude: number;
}

interface DistanceRequest {
    start: Coordinate;
    end: Coordinate;
}

interface ORSResponse {
    routes: Array<{
        summary: {
            distance: number;
            duration: number;
        };
    }>;
}

// Constants
const ORS_API_KEY = process.env.ORS_API_KEY || "5b3ce3597851110001cf6248648b24a586a84a30b26466c61b58570b"; // Better to use environment variable
const ORS_BASE_URL = "https://api.openrouteservice.org/v2/matrix/driving-car";

// OpenRouteService distance calculation
async function getDistance(start: Coordinate, end: Coordinate): Promise<number> {
    try {
        const response = await axios.post(ORS_BASE_URL,
            {
                locations: [
                    [start.longitude, start.latitude],
                    [end.longitude, end.latitude]
                ],
                metrics:["distance"],
                units:"km"
            },
            {
                headers: {
                    'Authorization': ORS_API_KEY,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            }
        );

        return response.data;
    } catch (error) {
        throw error;
    }
}

// Validation middleware
const validateCoordinates = (req: Request, res: Response, next: Function) => {
    const { start, end } = req.body as DistanceRequest;

    // Validate presence of coordinates
    if (!start || !end) {
        formatResponse(res, 400, false, "Missing coordinates", null);
        return;
    }

    // Validate coordinate values
    const isValidCoordinate = (coord: Coordinate) => {
        return coord.latitude >= -90 && coord.latitude <= 90 &&
            coord.longitude >= -180 && coord.longitude <= 180;
    };

    if (!isValidCoordinate(start) || !isValidCoordinate(end)) {
        formatResponse(res, 400, false, "Invalid coordinates", null);
        return;
    }

    next();
};

// Distance endpoint
router.post('/distance', isAuthenticated, validateCoordinates, async (req: Request, res: Response) => {
    try {
        const { start, end } = req.body as DistanceRequest;

        const distance = await getDistance(start, end);

        formatResponse(res, 200, true, "Distance calculated successfully", {
            distance,
            units: 'meters'
        });
    } catch (error) {
        console.error("Error calculating distance:", error);

        if (error instanceof Error) {
            formatResponse(res, 500, false, error.message, null);
        } else {
            formatResponse(res, 500, false, "An unexpected error occurred", null);
        }
    }
});

// Endpoint to update delivery status
router.patch('/order/:id/delivery-status', isAuthenticated, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { deliveryStatus } = req.body;

        // Validate delivery status
        const validStatuses = ['unassigned', 'pending', 'pickedUp', 'assigned', 'inProgress', 'rejected', 'completed'];
        if (!validStatuses.includes(deliveryStatus)) {
            return formatResponse(res, 400, false, "Invalid delivery status", null);
        }

        // Update the order
        const updatedOrder = await Order.findByIdAndUpdate(
            id,
            { deliveryStatus },
            { new: true, runValidators: true }
        ).populate('customer deliveryPerson orderedProducts.product');

        if (!updatedOrder) {
            return formatResponse(res, 404, false, "Order not found", null);
        }

        formatResponse(res, 200, true, "Delivery status updated successfully", updatedOrder);
    } catch (error) {
        console.error("Error updating delivery status:", error);
        formatResponse(res, 500, false, "Failed to update delivery status", error);
    }
});

// Endpoint to mark order as picked up (this will trigger inventory reduction)
router.patch('/order/:id/pickup', isAuthenticated, async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const pickupDate = new Date().toISOString();

        // Update the order with pickup date and ensure it's assigned
        const updatedOrder = await Order.findByIdAndUpdate(
            id,
            {
                orderStatus: 'assigned',
                'orderTimeline.pickUp': pickupDate
            },
            { new: true, runValidators: true }
        ).populate('customer deliveryPerson orderedProducts.product');

        if (!updatedOrder) {
            return formatResponse(res, 404, false, "Order not found", null);
        }

        formatResponse(res, 200, true, "Order marked as picked up successfully", {
            order: updatedOrder,
            pickupDate: pickupDate,
            message: "Inventory has been reduced for picked up items"
        });
    } catch (error) {
        console.error("Error marking order as picked up:", error);
        formatResponse(res, 500, false, "Failed to mark order as picked up", error);
    }
});

export default router;