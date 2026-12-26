import React from 'react';
import roseSeal from '../assets/rose-seal.webp';

export const FlowerWaxSeal: React.FC<{ className?: string }> = ({ className = 'w-[72px] h-[72px]' }) => (
  <img
    src={roseSeal}
    alt=""
    width={72}
    height={72}
    loading="eager"
    decoding="async"
    fetchPriority="high"
    draggable={false}
    className={`block select-none ${className}`}
  />
);