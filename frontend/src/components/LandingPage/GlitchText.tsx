import { useEffect, useState } from 'react';

interface GlitchTextProps {
  text: string;
  className?: string;
}

export function GlitchText({ text, className = '' }: GlitchTextProps) {
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsGlitching(true);
      setTimeout(() => setIsGlitching(false), 200);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <span className={`relative inline-block ${className}`}>
      <span className={isGlitching ? 'animate-pulse' : ''}>{text}</span>
      {isGlitching && (
        <>
          <span 
            className="absolute inset-0 text-emerald-400 opacity-70"
            style={{ transform: 'translate(-2px, -2px)' }}
          >
            {text}
          </span>
          <span 
            className="absolute inset-0 text-cyan-400 opacity-70"
            style={{ transform: 'translate(2px, 2px)' }}
          >
            {text}
          </span>
        </>
      )}
    </span>
  );
}
