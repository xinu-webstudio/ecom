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
// Function to calculate travel distance between two places
function calculateTravelDistance(origin, destination, apiKey) {
    return __awaiter(this, void 0, void 0, function* () {
        const baseUrl = "https://maps.googleapis.com/maps/api/distancematrix/json";
        const params = {
            origins: origin,
            destinations: destination,
            key: apiKey,
            units: "metric", // Use 'imperial' for miles
        };
        try {
            const response = yield axios_1.default.get(baseUrl, {
                params,
            });
            if (response.data.rows.length === 0 ||
                response.data.rows[0].elements.length === 0) {
                throw new Error("No results found");
            }
            const element = response.data.rows[0].elements[0];
            if (element.status === "OK") {
                return {
                    distance: element.distance.text,
                    duration: element.duration.text,
                };
            }
            else {
                throw new Error(`Error: ${element.status}`);
            }
        }
        catch (error) {
            console.error("Error calculating travel distance:", error);
            throw error;
        }
    });
}
// Example usage
(() => __awaiter(void 0, void 0, void 0, function* () {
    const origin = "New York, NY";
    const destination = "Los Angeles, CA";
    const apiKey = "YOUR_GOOGLE_API_KEY"; // Replace with your actual API key
    try {
        const result = yield calculateTravelDistance(origin, destination, apiKey);
        console.log(`Distance: ${result.distance}, Duration: ${result.duration}`);
    }
    catch (error) {
        console.error("Failed to calculate distance:", error);
    }
}))();
