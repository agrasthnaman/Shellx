import { useEffect } from 'react';
import { useTerminal } from '../../hooks/useTerminal';
import { useWebSocket } from '../../hooks/useWebSocket';
import 'xterm/css/xterm.css';

interface TerminalProps {
  sessionId: string | null;
  onSessionEnd?: () => void;
}

export function Terminal({ sessionId, onSessionEnd }: TerminalProps) {
  const { sendInput, sendResize, onMessage, isConnected } = useWebSocket(sessionId);

  const { terminalRef, handleMessage, fit } = useTerminal({
    onData: (data) => {
      sendInput(data);
    },
    onResize: (rows, cols) => {
      sendResize(rows, cols);
    },
  });

  useEffect(() => {
    if (!onMessage) return;

    const unsubscribe = onMessage((message) => {
      handleMessage(message);
      
      if (message.type === 'session_end') {
        onSessionEnd?.();
      }
    });

    return unsubscribe;
  }, [onMessage, handleMessage, onSessionEnd]);

  useEffect(() => {
    if (isConnected) {
      // Fit terminal when connected
      setTimeout(() => fit(), 100);
    }
  }, [isConnected, fit]);

  return (
    <div className="w-full h-full bg-[#1e1e1e]">
      <div ref={terminalRef} className="w-full h-full p-2" />
    </div>
  );
}
