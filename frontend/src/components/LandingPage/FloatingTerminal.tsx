import { useEffect, useState } from 'react';
import { Terminal } from 'lucide-react';

interface FloatingTerminalProps {
  position: { x: number; y: number };
  delay: number;
}

export function FloatingTerminal({ position, delay }: FloatingTerminalProps) {
  const [lines, setLines] = useState<string[]>([]);

  const commands = [
    '$ docker run -it alpine',
    '# Installing packages...',
    '✓ Setup complete',
    '$ python3 script.py',
    '> Running tests...',
    '✓ All tests passed',
  ];

  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < commands.length) {
        setLines(prev => [...prev, commands[currentIndex]]);
        currentIndex++;
      } else {
        setLines([]);
        currentIndex = 0;
      }
    }, 2000 + delay);

    return () => clearInterval(interval);
  }, [delay]);

  return (
    <div
      className="absolute glass rounded-2xl border border-emerald-500/20 p-6 backdrop-blur-xl"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
        animation: `float ${8 + delay / 1000}s ease-in-out infinite`,
        animationDelay: `${delay}ms`,
        width: '300px',
      }}
    >
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-emerald-500/20">
        <Terminal className="w-4 h-4 text-emerald-400" />
        <span className="text-sm font-mono text-gray-400">terminal</span>
        <div className="ml-auto flex gap-1">
          <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/50 animate-pulse"></div>
        </div>
      </div>
      <div className="space-y-2 font-mono text-xs">
        {lines.map((line, i) => (
          <div 
            key={i} 
            className={`${
              line.startsWith('$') ? 'text-emerald-400' : 
              line.startsWith('#') ? 'text-gray-500' :
              line.startsWith('✓') ? 'text-green-400' :
              line.startsWith('>') ? 'text-cyan-400' :
              'text-gray-400'
            }`}
            style={{
              animation: 'fadeIn 0.3s ease-in',
            }}
          >
            {line}
          </div>
        ))}
        {lines.length > 0 && <span className="text-emerald-400 animate-pulse">_</span>}
      </div>
    </div>
  );
}
