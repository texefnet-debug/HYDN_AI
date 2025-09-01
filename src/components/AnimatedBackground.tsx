// HYDN_TAGS: ["component","animatedbackground","hydn"]
import React, { useEffect, useState } from 'react';

interface MousePosition {
  x: number;
  y: number;
}

const AnimatedBackground: React.FC = () => {
  const [mousePosition, setMousePosition] = useState<MousePosition>({ x: 0, y: 0 });
  const [sparkles, setSparkles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    // Generate random sparkles
    const generateSparkles = () => {
      const newSparkles = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 4
      }));
      setSparkles(newSparkles);
    };

    generateSparkles();

    // Mouse tracking
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <>
      {/* Animated Sparkles Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {sparkles.map((sparkle) => (
          <div
            key={sparkle.id}
            className="absolute w-1 h-1 bg-blue-400 rounded-full animate-pulse"
            style={{
              left: `${sparkle.x}%`,
              top: `${sparkle.y}%`,
              animationDelay: `${sparkle.delay}s`,
              animationDuration: '3s'
            }}
          >
            <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-75" />
          </div>
        ))}
      </div>

      {/* Mouse Stardust Effect */}
      <div
        className="fixed pointer-events-none z-10 w-32 h-32 rounded-full"
        style={{
          left: mousePosition.x - 64,
          top: mousePosition.y - 64,
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(147, 51, 234, 0.2) 50%, transparent 70%)',
          filter: 'blur(8px)',
          transition: 'all 0.1s ease-out'
        }}
      />
      
      {/* Additional ripple effect */}
      <div
        className="fixed pointer-events-none z-10 w-16 h-16 rounded-full border border-blue-400/50 animate-ping"
        style={{
          left: mousePosition.x - 32,
          top: mousePosition.y - 32,
          animationDuration: '2s'
        }}
      />
    </>
  );
};

export default AnimatedBackground;