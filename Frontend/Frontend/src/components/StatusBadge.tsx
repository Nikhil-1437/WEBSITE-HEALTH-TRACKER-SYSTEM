import React from 'react';

interface StatusBadgeProps {
  status: 'up' | 'down' | 'degraded';
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status = 'degraded', size = 'md' }) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  const statusConfig = {
    up: {
      bg: 'bg-success-100',
      text: 'text-success-700',
      dot: 'bg-success-500',
      label: 'Operational',
      glow: 'shadow-success-500/20',
    },
    down: {
      bg: 'bg-danger-100',
      text: 'text-danger-700',
      dot: 'bg-danger-500',
      label: 'Down',
      glow: 'shadow-danger-500/20',
    },
    degraded: {
      bg: 'bg-warning-100',
      text: 'text-warning-700',
      dot: 'bg-warning-500',
      label: 'Degraded',
      glow: 'shadow-warning-500/20',
    },
  };

  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${config.bg} ${config.text} ${sizeClasses[size]} shadow-sm`}
    >
      <span className={`relative flex h-2 w-2`}>
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.dot} opacity-75`} />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${config.dot}`} />
      </span>
      {config.label}
    </span>
  );
};
