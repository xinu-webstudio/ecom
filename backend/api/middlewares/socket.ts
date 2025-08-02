import { Server as SocketServer } from "socket.io";
import { Server as HTTPServer } from "http";
import { User } from "../models/user.model";
import jwt from "jsonwebtoken";
import constants from "../constants";
const activeUsers = new Map<string, LocationData>();
// Define location data interface
interface LocationData {
  userId: string;
  userName: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  phone: number;
  FCMToken: string;
  deviceInfo?: {
    model?: string;
    platform?: string;
    version?: string;
    battery?: number;
    fingerprint?: string; // Device fingerprint instead of MAC
    screenResolution?: string;
    timezone?: string;
    language?: string;
  };
  status?: string;
  lastSeen: any;
}

export const configureSocket = (server: HTTPServer): SocketServer => {
  const io = new SocketServer(server, {
    cors: {
      origin: ["http://localhost:5173"],
      allowedHeaders: ["Content-Type", "Authorization"],
      methods: ["POST", "GET"],
      credentials: true,
    },
    pingTimeout: 60000, // Close connection after 60 seconds of inactivity
    pingInterval: 25000, // Check connection every 25 seconds
    transports: ["websocket"], // Use WebSocket only
    httpCompression: true, // Compress messages
  });

  // Create a namespace for location tracking
  const locationNamespace = io.of("/location");

  // Store location history (limited entries per user)
  const locationHistory = new Map<string, LocationData[]>();

  // Authentication middleware
  locationNamespace.use(async (socket, next) => {
    try {
      const token =
          socket.handshake.auth.token ||
          socket.handshake.headers.authorization?.split(" ")[1];

      if (!token) {
        return next(new Error("Authentication error: Token required"));
      }

      const decoded = jwt.verify(token, constants.JWT_SECRET) as any;
      if (!decoded || !decoded.userId) {
        return next(new Error("Authentication error: Invalid token"));
      }

      const user = await User.findById(decoded.userId);
      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }
      socket.data.user = {
        _id: user._id,
        role: user.role,
        name: user.name,
      };

      next();
    } catch (error) {
      console.error("Socket authentication error:", error);
      next(new Error("Authentication error"));
    }
  });

  // Location namespace connection handler
  locationNamespace.on("connection", async (socket) => {
    const userId = socket.data.user._id.toString();
    const userRole = socket.data.user.role;
    const userName = socket.data.user.name;

    // Users join their own room
    socket.join(`user:${userId}`);

    console.log(`User connected: ${userName} (${userId}), role: ${userRole}`);

    // Handle admin connections
    if (userRole === "admin") {
      socket.join("admin-dashboard");

      // Send all active locations to the admin
      const activeLocations = Array.from(activeUsers.values());
      socket.emit("all-active-locations", activeLocations);
    } else {
      // For regular users/drivers, mark them as online
      if (activeUsers.has(userId)) {
        const userData = activeUsers.get(userId);
        if (userData) {
          userData.status = "online";
          // Notify admins about user reconnection
          locationNamespace.to("admin-dashboard").emit("user-status-change", {
            userId,
            userName,
            status: "online"
          });
        }
      }
    }

    // Handle location updates from mobile devices
    socket.on("update-location", (locationData) => {
      try {
        // Validate and enrich location data
        const updatedLocationData: LocationData = {
          ...locationData,
          userId,
          userName: socket.data.user.name,
          timestamp: locationData.timestamp || Date.now(),
          status: "online"
        };

        // Store in memory
        activeUsers.set(userId, updatedLocationData);

        // Add to location history
        storeLocationHistory(updatedLocationData);

        // Notify admin dashboard
        locationNamespace.to("admin-dashboard").emit("location-update", updatedLocationData);

        // Acknowledge receipt to the client
        socket.emit("location-received", {
          timestamp: updatedLocationData.timestamp,
          status: "success",
        });
      } catch (error) {
        console.error("Error processing location update:", error);
        socket.emit("location-received", {
          timestamp: Date.now(),
          status: "error",
          message: "Failed to process location update",
        });
      }
    });

    // Handle batch location updates
    socket.on("batch-location-update", (locationDataArray) => {
      if (!Array.isArray(locationDataArray) || locationDataArray.length === 0) {
        return socket.emit("batch-location-received", {
          status: "error",
          message: "Invalid batch data",
        });
      }

      try {
        // Process each location entry
        const processedData = locationDataArray.map((data) => ({
          ...data,
          userId,
          userName: socket.data.user.name,
          timestamp: data.timestamp || Date.now(),
          status: "online"
        }));

        // Sort by timestamp (newest first)
        processedData.sort((a, b) => b.timestamp - a.timestamp);

        // Store most recent location in memory
        const mostRecent = processedData[0];
        activeUsers.set(userId, mostRecent);

        // Notify admin dashboard about the most recent location
        locationNamespace.to("admin-dashboard").emit("location-update", mostRecent);

        // Store full batch in history with limit
        let count = 0;
        for (const location of processedData) {
          // Limit batch storage to prevent memory issues
          if (count < 50) { // Limit to 50 history points per batch
            storeLocationHistory(location);
            count++;
          } else {
            break;
          }
        }

        // Acknowledge receipt
        socket.emit("batch-location-received", {
          status: "success",
          count: processedData.length,
          storedCount: count,
        });
      } catch (error) {
        console.error("Error processing batch location update:", error);
        socket.emit("batch-location-received", {
          status: "error",
          message: "Failed to process batch location update",
        });
      }
    });

    // Admin-specific event handlers
    if (userRole === "admin") {
      // Request location history for a specific user
      socket.on("request-location-history", (requestData) => {
        try {
          const { userId, limit = 50 } = requestData;
          const history = locationHistory.get(userId) || [];

          // Send limited history data
          socket.emit("location-history", {
            userId,
            history: history.slice(0, limit)
          });
        } catch (error) {
          console.error("Error fetching location history:", error);
          socket.emit("error", {
            message: "Failed to fetch location history",
          });
        }
      });

      // Request all active users
      socket.on("request-active-users", () => {
        try {
          const users = Array.from(activeUsers.values()).map(userData => ({
            userId: userData.userId,
            userName: userData.userName,
            status: userData.status || "online",
            lastSeen: userData.timestamp
          }));

          socket.emit("active-users", users);
        } catch (error) {
          console.error("Error fetching active users:", error);
          socket.emit("error", { message: "Failed to fetch active users" });
        }
      });
    }

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${userName} (${userId})`);

      // If it's not an admin, update status
      if (userRole !== "admin") {
        const userData = activeUsers.get(userId);
        if (userData) {
          userData.status = "offline";
          userData.lastSeen = Date.now();

          // Notify admin dashboard about status change
          locationNamespace.to("admin-dashboard").emit("user-status-change", {
            userId,
            userName,
            status: "offline",
            lastSeen: Date.now(),
            lastLocation: {
              latitude: userData.latitude,
              longitude: userData.longitude,
              timestamp: userData.timestamp,
            },
          });
        }
      }
    });
  });

  // Helper function to store location history
  function storeLocationHistory(locationData: LocationData): void {
    const userId = locationData.userId;

    // Initialize history array if it doesn't exist
    if (!locationHistory.has(userId)) {
      locationHistory.set(userId, []);
    }

    // Get current history
    const history = locationHistory.get(userId)!;

    // Add new location data
    history.unshift(locationData);

    // Limit history size to 1000 positions
    if (history.length > 1000) {
      history.length = 1000;
    }
  }

  // Periodic cleanup - run every 15 minutes
  setInterval(() => {
    try {
      const now = Date.now();
      const staleThreshold = 30 * 60 * 1000; // 30 minutes
      let removedCount = 0;

      // Check for stale users
      activeUsers.forEach((userData, userId) => {
        if (now - userData.timestamp > staleThreshold) {
          // Update status to offline
          userData.status = "offline";
          userData.lastSeen = now;

          // Notify admin dashboard
          locationNamespace.to("admin-dashboard").emit("user-status-change", {
            userId,
            userName: userData.userName,
            status: "offline",
            lastSeen: now,
            lastLocation: {
              latitude: userData.latitude,
              longitude: userData.longitude,
              timestamp: userData.timestamp,
            },
          });

          removedCount++;
        }
      });

      if (removedCount > 0) {
        console.log(`Marked ${removedCount} users as offline due to inactivity`);
      }

      console.log(`Location tracking health check: ${activeUsers.size} users in system`);
    } catch (error) {
      console.error("Error in periodic cleanup:", error);
    }
  }, 15 * 60 * 1000);

  return io;
};

// Function to get nearby users - now using in-memory data
export const getNearbyUsers = (
    longitude: number,
    latitude: number,
    radius: number,
    unit: string = "km"
): LocationData[] => {
  // Get all active users
  const users = Array.from(activeUsers.values());

  // Calculate distances and filter by radius
  return users
      .map((user) => {
        const distance = calculateDistance(
            latitude, longitude,
            user.latitude, user.longitude,
            unit === "km"
        );

        return {
          ...user,
          distance
        };
      })
      .filter(user => user.distance <= radius)
      .sort((a, b) => (a.distance || 0) - (b.distance || 0));
};

// Helper function to calculate distance between two points on Earth
function calculateDistance(
    lat1: number, lon1: number,
    lat2: number, lon2: number,
    inKm: boolean = true
): number {
  const R = inKm ? 6371 : 3959; // Earth radius in km or miles

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon/2) * Math.sin(dLon/2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;

  return distance;
}

function toRad(degrees: number): number {
  return degrees * Math.PI / 180;
}

// Make activeUsers available for other modules if needed
export const getActiveUsers = () => {
  return Array.from(activeUsers.values());
};
