// Reusable Golden Avatar Icon component
import React from 'react';
import * as FaIcons from 'react-icons/fa';

export const AVATAR_OPTIONS = [
  { id: 'brain', icon: 'FaBrain', label: 'Neural Mesh', desc: 'Core cognitive grid' },
  { id: 'wallet', icon: 'FaWallet', label: 'Asset Ledger', desc: 'Secure energy bank' },
  { id: 'bolt', icon: 'FaBolt', label: 'Quantum Charge', desc: 'High voltage protocol' },
  { id: 'shield', icon: 'FaShieldAlt', label: 'Burnout Shield', desc: 'Exhaustion firewall' },
  { id: 'cog', icon: 'FaCog', label: 'Matrix Core', desc: 'System administrator' },
  { id: 'code', icon: 'FaCode', label: 'Binary Flow', desc: 'Developer console' },
  { id: 'battery', icon: 'FaBatteryFull', label: 'Capacity Cell', desc: '1,000 point balance' },
  { id: 'star', icon: 'FaStar', label: 'Prime Elite', desc: 'Executive status account' }
];

const AvatarIcon = ({ id, className = 'text-lg' }) => {
  const option = AVATAR_OPTIONS.find(o => o.id === id) || AVATAR_OPTIONS[0];
  const IconComponent = FaIcons[option.icon];
  return IconComponent ? <IconComponent className={className} /> : <FaIcons.FaBrain className={className} />;
};

export default AvatarIcon;
