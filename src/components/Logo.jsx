// Custom gold brain SVG logo component for Neuro Matrix
import React from 'react';

const Logo = ({ className = 'w-9 h-9' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
    >
      <defs>
        <linearGradient id="logo-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="30%" stopColor="#ffd700" />
          <stop offset="70%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#ffd700" />
        </linearGradient>
        <filter id="logo-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <g filter="url(#logo-glow)">
        <path
          fill="url(#logo-gold-grad)"
          d="M400 224c0-38.3-15.6-73-40.8-98C332 94.6 295.6 80 256 80c-79.5 0-144 64.5-144 144 0 35.6 12.9 68.2 34.3 93.3-2.9 8.7-4.3 17.8-4.3 26.7 0 44.1 35.9 80 80 80 8.4 0 16.7-1.3 24.6-3.8 23.3 32.5 61.2 53.8 103.4 53.8 70.7 0 128-57.3 128-128c0-8.9-1-17.7-2.9-26.3 16.3-25.1 24.9-54.8 24.9-89.7zm-208 80c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm128 64c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm0-128c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48z"
        />
      </g>
    </svg>
  );
};

export default Logo;
