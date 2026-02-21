import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ConfettiProps {
  count?: number;
}

const ConfettiExplosion: React.FC<ConfettiProps> = ({ count = 50 }) => {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 400 - 200, // Spread X
      y: Math.random() * -300 - 50, // Upwards
      r: Math.random() * 360,
      scale: Math.random() * 0.5 + 0.5,
      color: ['#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#8B5CF6'][Math.floor(Math.random() * 5)]
    }));
    setParticles(newParticles);
  }, [count]);

  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
          animate={{
            x: p.x,
            y: p.y,
            opacity: 0,
            scale: p.scale,
            rotate: p.r,
          }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{
            position: 'absolute',
            width: '10px',
            height: '10px',
            backgroundColor: p.color,
            borderRadius: '50%',
          }}
        />
      ))}
    </div>
  );
};

export default ConfettiExplosion;
