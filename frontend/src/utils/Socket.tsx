import { useAuth } from '@/hooks/useAuth';
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
} from 'react';
import { io, Socket } from 'socket.io-client';
import _ from 'lodash';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  connectionError: string | null;
  connectedUserData: any[];
  activeUsers: any[];
}

export const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  connectionError: null,
  connectedUserData: [],
  activeUsers: [],
});

const API_BASE_URL = 'https://api-bhansa.webstudiomatrix.com/location'; // Ensure this matches your backend socket namespace

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const { data: authData } = useAuth();

  // Separate state for connected users and active users
  const [connectedUserData, setConnectedUserData] = useState<any[]>([]);
  const [activeUsers, setActiveUsers] = useState<any[]>([]);

  // Refs for tracking and managing updates
  const pendingUpdates = useRef<Map<string, any>>(new Map());
  const lastUpdateTime = useRef<number>(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced function to apply location updates
  const applyLocationUpdates = useRef(
    _.debounce(() => {
      if (pendingUpdates.current.size === 0) return;

      const now = Date.now();
      if (now - lastUpdateTime.current < 3000) return;

      lastUpdateTime.current = now;

      setConnectedUserData((prevData) => {
        const prevDataMap = new Map(
          prevData.map((driver) => [driver.userId, driver])
        );

        pendingUpdates.current.forEach((updateData, userId) => {
          prevDataMap.set(userId, {
            ...(prevDataMap.get(userId) || {}),
            ...updateData,
          });
        });

        const updatedData = Array.from(prevDataMap.values());
        pendingUpdates.current.clear();

        return updatedData;
      });
    }, 8000)
  ).current;

  // Periodic active users request for admin
  const requestActiveUsers = useCallback(() => {
    if (socket && authData?.user?.role === 'admin' && isConnected) {
      socket.emit('request-active-users');
      console.log('Requesting active users...');
    }
  }, [socket, authData?.user?.role, isConnected]);

  useEffect(() => {
    // Set up periodic active users request every 5 seconds
    const activeUsersInterval = setInterval(requestActiveUsers, 10000);

    return () => {
      clearInterval(activeUsersInterval);
    };
  }, [requestActiveUsers]);

  // Enhanced socket connection setup
  useEffect(() => {
    // Check for valid authentication
    if (!authData?.token || !authData?.user?._id) {
      console.log('Auth data not available, cannot connect socket');
      return;
    }

    // Clean up existing socket
    if (socket) {
      socket.disconnect();
    }

    console.log('Initializing socket connection...');

    const newSocket: Socket = io(API_BASE_URL, {
      path: '/socket.io',
      withCredentials: true,
      auth: { token: authData.token },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 5000,
      transports: ['websocket'],
      autoConnect: true,
      forceNew: true,
      timeout: 10000,
    });

    // Connection event handlers
    newSocket.on('connect', () => {
      console.log(`Socket connected with ID: ${newSocket.id}`);
      setIsConnected(true);
      setConnectionError(null);

      // Request active users if admin
      if (authData.user.role === 'admin') {
        newSocket.emit('request-active-users');
      }
    });

    newSocket.on('disconnect', (reason) => {
      console.log(`Socket disconnected. Reason: ${reason}`);
      setIsConnected(false);

      // Automatic reconnection strategy
      if (reason === 'io server disconnect') {
        reconnectTimeoutRef.current = setTimeout(() => {
          newSocket.connect();
        }, 5000);
      }
    });

    newSocket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
      setConnectionError(`Connection error: ${err.message}`);
      setIsConnected(false);

      // Fallback transport attempt
      setTimeout(() => {
        if (!newSocket.connected) {
          newSocket.io.opts.transports = ['polling', 'websocket'];
        }
      }, 5000);
    });

    // Admin-specific event listeners
    if (authData.user.role === 'admin') {
      // Initial load of all active locations
      newSocket.on('all-active-locations', (locations) => {
        console.log('All active locations:', locations);
        const onlineDriverLocations =
          locations?.filter((item: any) => item?.status === 'online') || [];

        setConnectedUserData(onlineDriverLocations);
        setActiveUsers(onlineDriverLocations);
        lastUpdateTime.current = Date.now();
      });

      // Handle active users response
      newSocket.on('active-users', (users) => {
        console.log('Active users received:', users);
        setActiveUsers(users);
      });

      // Real-time location updates
      newSocket.on('location-update', (data) => {
        if (data.userId) {
          pendingUpdates.current.set(data.userId, data);
          applyLocationUpdates();
        }
      });

      // User status change handling
      newSocket.on('user-status-change', (statusData) => {
        console.log('User status change:', statusData);

        // Update active users and connected user data
        setActiveUsers((prev) =>
          prev.map((user) =>
            user.userId === statusData.userId
              ? {
                  ...user,
                  status: statusData.status,
                  lastSeen: statusData.lastSeen,
                }
              : user
          )
        );

        setConnectedUserData((prev) =>
          prev.map((user) =>
            user.userId === statusData.userId
              ? {
                  ...user,
                  status: statusData.status,
                  lastSeen: statusData.lastSeen,
                }
              : user
          )
        );
      });
    }

    setSocket(newSocket);

    // Cleanup function
    return () => {
      // Cancel reconnection timeout if exists
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }

      // Cancel debounced updates
      applyLocationUpdates.cancel();

      // Remove all event listeners
      newSocket.off('connect');
      newSocket.off('disconnect');
      newSocket.off('connect_error');

      if (authData.user.role === 'admin') {
        newSocket.off('all-active-locations');
        newSocket.off('active-users');
        newSocket.off('location-update');
        newSocket.off('user-status-change');
      }

      // Disconnect socket
      newSocket.disconnect();
    };
  }, [authData?.token, authData?.user?._id, applyLocationUpdates]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        connectionError,
        connectedUserData,
        activeUsers,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
