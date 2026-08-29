/* eslint-disable react-hooks/set-state-in-effect, react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createSocket } from '../api/socketClient';
import { useSession } from './SessionContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { isAuthenticated, token } = useSession();
  const socketRef = useRef(null);
  const [socket, setSocket] = useState(null);
  const [status, setStatus] = useState('offline');

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socketRef.current) {
        socketRef.current.removeAllListeners();
        socketRef.current.disconnect();
        socketRef.current = null;
      }

      setSocket(null);
      setStatus('offline');
      return undefined;
    }

    const nextSocket = createSocket(token);
    socketRef.current = nextSocket;
    setSocket(nextSocket);
    setStatus('connecting');

    const handleConnect = () => setStatus('connected');
    const handleDisconnect = () => setStatus('offline');
    const handleError = () => setStatus('offline');

    nextSocket.on('connect', handleConnect);
    nextSocket.on('disconnect', handleDisconnect);
    nextSocket.on('connect_error', handleError);

    return () => {
      nextSocket.off('connect', handleConnect);
      nextSocket.off('disconnect', handleDisconnect);
      nextSocket.off('connect_error', handleError);
      nextSocket.removeAllListeners();
      nextSocket.disconnect();
      if (socketRef.current === nextSocket) {
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, token]);

  const emitWithAck = useMemo(
    () => async (event, payload) => {
      if (!socketRef.current?.connected) {
        throw new Error('Socket is not connected');
      }

      return new Promise((resolve, reject) => {
        socketRef.current.timeout(10000).emit(event, payload, (timeoutError, response) => {
          if (timeoutError) {
            reject(new Error('Socket request timed out'));
            return;
          }
          if (response?.success === false) {
            reject(new Error(response?.message || 'Socket request failed'));
            return;
          }

          resolve(response);
        });
      });
    },
    []
  );

  const value = {
    socket,
    status,
    isConnected: status === 'connected',
    emitWithAck,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }

  return context;
};
