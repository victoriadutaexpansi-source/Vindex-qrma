import React from 'react';
import { StatusLevel } from '../types/quantum';

interface StatusIndicatorProps {
  status: StatusLevel;
  size?: 'sm' | 'md';
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, size = 'sm' }) => {
  const textSize = size === 'md' ? 'text-sm font-semibold' : 'text-xs font-medium';

  if (status === 'peringatan') {
    return (
      <span className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-rose-400 ${textSize}`}>
        <span aria-hidden="true">✖</span>
        <span>Peringatan</span>
      </span>
    );
  }

  if (status === 'perhatian') {
    return (
      <span className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-amber-400 ${textSize}`}>
        <span aria-hidden="true">▲</span>
        <span>Perhatian</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-emerald-400 ${textSize}`}>
      <span aria-hidden="true">●</span>
      <span>Normal</span>
    </span>
  );
};
