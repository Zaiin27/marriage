import React from 'react';
import roseSeal from '../assets/rose-seal.png';

export const FlowerWaxSeal: React.FC<{ className?: string }> = ({ className = 'w-[72px] h-[72px]' }) => (
  <img src={roseSeal} alt="" draggable={false} className={`block select-none ${className}`} />
);