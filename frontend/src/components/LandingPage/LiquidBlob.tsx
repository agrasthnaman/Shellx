import { useEffect, useRef } from 'react';

interface LiquidBlobProps {
  color?: string;
  size?: number;
  speed?: number;
}

export function LiquidBlob({ color = '#10b981', size = 400, speed = 20 }: LiquidBlobProps) {
  const blobRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const blob = blobRef.current;
    if (!blob) return;

    let mouseX = 0;
    let mouseY = 0;
    let blobX = window.innerWidth / 2;
    let blobY = window.innerHeight / 2;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const animate = () => {
      const dx = mouseX - blobX;
      const dy = mouseY - blobY;
      
      blobX += dx / speed;
      blobY += dy / speed;

      blob.style.left = `${blobX}px`;
      blob.style.top = `${blobY}px`;

      requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove);
    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [speed]);

  return (
    <div
      ref={blobRef}
      className="fixed pointer-events-none"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color}40, transparent 70%)`,
        filter: 'blur(60px)',
        transform: 'translate(-50%, -50%)',
        transition: 'width 0.3s, height 0.3s',
        zIndex: 1,
      }}
    />
  );
}
