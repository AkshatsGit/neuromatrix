// Reusable global background component rendering slow falling 3D golden rings
import React, { useMemo } from 'react';

const GoldenRingsBackground = () => {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // Fewer rings on mobile (7) to prevent jank, more on desktop (10)
  const ringCount = isMobile ? 7 : 10;

  const rings = useMemo(() =>
    Array.from({ length: ringCount }).map((_, i) => {
      // Smaller size range on mobile to reduce GPU load
      const minSize = isMobile ? 50 : 70;
      const maxSize = isMobile ? 130 : 180;
      const size = Math.floor(Math.random() * (maxSize - minSize)) + minSize;
      const left = Math.random() * 100;
      const duration = Math.random() * 18 + 22; // 22s–40s slow fall
      const delay = Math.random() * -30;

      return {
        id: i,
        style: {
          width: `${size}px`,
          height: `${size}px`,
          left: `${left}%`,
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          willChange: 'transform, opacity', // hint browser to composite on GPU
        }
      };
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [ringCount]);

  return (
    <div className="falling-ring-container fixed inset-0 overflow-hidden pointer-events-none select-none">
      {rings.map((ring) => (
        <div
          key={ring.id}
          className="falling-ring gold-ring-3d"
          style={ring.style}
        />
      ))}
    </div>
  );
};

export default GoldenRingsBackground;
