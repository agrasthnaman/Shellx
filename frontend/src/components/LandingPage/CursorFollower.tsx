import { useEffect, useState } from 'react';

export function CursorFollower() {
  const [trails, setTrails] = useState<Array<{ id: number; x: number; y: number }>>([]);

  useEffect(() => {
    let lastTime = Date.now();
    
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastTime > 50) { // Throttle trail creation
        const newTrail = { id: now, x: e.clientX, y: e.clientY };
        setTrails(prev => [...prev.slice(-20), newTrail]); // Keep last 20
        lastTime = now;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 9999 }}>
      {trails.map((trail, i) => (
        <div
          key={trail.id}
          className="absolute w-3 h-3 rounded-full"
          style={{
            left: trail.x,
            top: trail.y,
            background: `radial-gradient(circle, rgba(16, 185, 129, ${0.5 - i * 0.02}), transparent)`,
            transform: 'translate(-50%, -50%)',
            animation: 'fadeOut 1s ease-out forwards',
          }}
        />
      ))}
    </div>
  );
}
