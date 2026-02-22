import { useEffect, useRef, useState } from 'react';
import { WebSocketService } from '../services/websocket';
import { WSMessage } from '../types';

export function useWebSocket(sessionId: string | null) {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocketService | null>(null);

  useEffect(() => {
    if (!sessionId) return;

    const ws = new WebSocketService();
    wsRef.current = ws;

    ws.connect(sessionId)
      .then(() => {
        setIsConnected(true);
        setError(null);
      })
      .catch((err) => {
        setError(err.message);
        setIsConnected(false);
      });

    return () => {
      ws.disconnect();
      wsRef.current = null;
      setIsConnected(false);
    };
  }, [sessionId]);

  const sendMessage = (message: WSMessage) => {
    wsRef.current?.send(message);
  };

  const sendInput = (data: string) => {
    wsRef.current?.sendInput(data);
  };

  const sendResize = (rows: number, cols: number) => {
    wsRef.current?.sendResize(rows, cols);
  };

  const onMessage = (handler: (message: WSMessage) => void) => {
    return wsRef.current?.onMessage(handler);
  };

  return {
    isConnected,
    error,
    sendMessage,
    sendInput,
    sendResize,
    onMessage,
    ws: wsRef.current,
  };
}
