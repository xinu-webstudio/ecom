import { useSocket } from '@/utils/Socket';
import { Dashboard } from '../../components';
import { DashboardData } from '../../mock/dashboard-data';
import { useEffect } from 'react';
import { VoiceStatusIndicator, VoiceCommandHelp } from '../../components/voice';

export const DashboardPage = () => {
  const { totalRevenue, todayOrders, newlyJoinedCustomers } = DashboardData();
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Send location update
    const sendLocationUpdate = () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: Date.now(),
          };

          socket.emit('update-location', locationData);
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    };

    // Send location every 30 seconds
    const interval = setInterval(sendLocationUpdate, 30000);

    // Initial location send
    sendLocationUpdate();

    return () => clearInterval(interval);
  }, [socket, isConnected]);

  console.log(socket, 'socket from dashboard');

  return (
    <>
      {/* Voice Control Integration */}
      <div
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 1000,
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
        }}
      >
        <VoiceStatusIndicator />
        <VoiceCommandHelp />
      </div>

      <Dashboard
        totalRevenue={totalRevenue}
        dailyOrder={todayOrders}
        newCustomer={newlyJoinedCustomers}
      />

      {/* Voice Widget - Always available */}
    </>
  );
};
