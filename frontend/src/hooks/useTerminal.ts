import { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { WebLinksAddon } from 'xterm-addon-web-links';
import { WSMessage } from '../types';

interface UseTerminalOptions {
  onData: (data: string) => void;
  onResize?: (rows: number, cols: number) => void;
}

export function useTerminal({ onData, onResize }: UseTerminalOptions) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    // Create terminal instance
    const terminal = new Terminal({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'JetBrains Mono, Fira Code, monospace',
      theme: {
        background: '#1e1e1e',
        foreground: '#d4d4d4',
        cursor: '#ffffff',
        black: '#000000',
        red: '#cd3131',
        green: '#0dbc79',
        yellow: '#e5e510',
        blue: '#2472c8',
        magenta: '#bc3fbc',
        cyan: '#11a8cd',
        white: '#e5e5e5',
        brightBlack: '#666666',
        brightRed: '#f14c4c',
        brightGreen: '#23d18b',
        brightYellow: '#f5f543',
        brightBlue: '#3b8eea',
        brightMagenta: '#d670d6',
        brightCyan: '#29b8db',
        brightWhite: '#e5e5e5',
      },
      convertEol: true,
    });

    const fitAddon = new FitAddon();
    const webLinksAddon = new WebLinksAddon();

    terminal.loadAddon(fitAddon);
    terminal.loadAddon(webLinksAddon);

    terminal.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = terminal;
    fitAddonRef.current = fitAddon;

    // Handle terminal input
    terminal.onData((data) => {
      onData(data);
    });

    // Handle terminal resize
    terminal.onResize(({ rows, cols }) => {
      onResize?.(rows, cols);
    });

    // Handle window resize
    const handleResize = () => {
      fitAddon.fit();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      terminal.dispose();
      xtermRef.current = null;
      fitAddonRef.current = null;
    };
  }, [onData, onResize]);

  const write = (data: string) => {
    xtermRef.current?.write(data);
  };

  const writeln = (data: string) => {
    xtermRef.current?.writeln(data);
  };

  const clear = () => {
    xtermRef.current?.clear();
  };

  const fit = () => {
    fitAddonRef.current?.fit();
  };

  const handleMessage = (message: WSMessage) => {
    switch (message.type) {
      case 'output':
        if (message.data) {
          write(message.data);
        }
        break;
      case 'session_ready':
        writeln('✓ Session ready. You can now enter commands.');
        writeln('');
        break;
      case 'session_end':
        writeln('');
        writeln(`✗ Session ended: ${message.reason}`);
        break;
      case 'error':
        writeln('');
        writeln(`✗ Error: ${message.message}`);
        break;
    }
  };

  return {
    terminalRef,
    terminal: xtermRef.current,
    write,
    writeln,
    clear,
    fit,
    handleMessage,
  };
}
