import axios from "axios";

// Define the structure of the response from the Google Distance Matrix API
interface DistanceMatrixResponse {
  rows: Array<{
    elements: Array<{
      distance: {
        text: string;
        value: number; // Distance in meters
      };
      duration: {
        text: string;
        value: number; // Duration in seconds
      };
      status: string;
    }>;
  }>;
}

// Function to calculate travel distance between two places
async function calculateTravelDistance(
  origin: string,
  destination: string,
  apiKey: string,
): Promise<{ distance: string; duration: string }> {
  const baseUrl = "https://maps.googleapis.com/maps/api/distancematrix/json";
  const params = {
    origins: origin,
    destinations: destination,
    key: apiKey,
    units: "metric", // Use 'imperial' for miles
  };

  try {
    const response = await axios.get<DistanceMatrixResponse>(baseUrl, {
      params,
    });

    if (
      response.data.rows.length === 0 ||
      response.data.rows[0].elements.length === 0
    ) {
      throw new Error("No results found");
    }

    const element = response.data.rows[0].elements[0];

    if (element.status === "OK") {
      return {
        distance: element.distance.text,
        duration: element.duration.text,
      };
    } else {
      throw new Error(`Error: ${element.status}`);
    }
  } catch (error) {
    console.error("Error calculating travel distance:", error);
    throw error;
  }
}

// Example usage
(async () => {
  const origin = "New York, NY";
  const destination = "Los Angeles, CA";
  const apiKey = "YOUR_GOOGLE_API_KEY"; // Replace with your actual API key

  try {
    const result = await calculateTravelDistance(origin, destination, apiKey);
    console.log(`Distance: ${result.distance}, Duration: ${result.duration}`);
  } catch (error) {
    console.error("Failed to calculate distance:", error);
  }
})();
