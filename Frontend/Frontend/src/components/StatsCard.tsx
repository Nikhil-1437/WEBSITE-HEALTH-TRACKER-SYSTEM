import React from 'react';
import { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color: 'blue' | 'green' | 'amber' | 'red';
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, trend, color }) => {
  const colorClasses = {
    blue: {
      gradient: 'from-primary-500/10 to-primary-600/5',
      bg: 'bg-primary-500/10',
      text: 'text-primary-400',
      ring: 'ring-primary-500/20',
      iconBg: 'bg-gradient-to-br from-primary-500 to-primary-600',
    },
    green: {
      gradient: 'from-success-500/10 to-success-600/5',
      bg: 'bg-success-500/10',
      text: 'text-success-400',
      ring: 'ring-success-500/20',
      iconBg: 'bg-gradient-to-br from-success-500 to-success-600',
    },
    amber: {
      gradient: 'from-warning-500/10 to-warning-600/5',
      bg: 'bg-warning-500/10',
      text: 'text-warning-400',
      ring: 'ring-warning-500/20',
      iconBg: 'bg-gradient-to-br from-warning-500 to-warning-600',
    },
    red: {
      gradient: 'from-danger-500/10 to-danger-600/5',
      bg: 'bg-danger-500/10',
      text: 'text-danger-400',
      ring: 'ring-danger-500/20',
      iconBg: 'bg-gradient-to-br from-danger-500 to-danger-600',
    },
  };

  const colors = colorClasses[color];

  return (
    <div className={`card p-6 hover:-translate-y-1 relative overflow-hidden group`}>
      {/* Gradient background overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
      
      {/* Animated shine effect */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-white/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:rotate-180" />
      
      <div className="relative flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-surface-400 mb-1 group-hover:text-surface-300 transition-colors">{title}</p>
          <p className="text-3xl font-bold text-white tracking-tight group-hover:scale-105 transition-transform origin-left">
            {value}
            <span className="text-lg ml-1 text-surface-500">{title.includes('Response') && 'ms'}</span>
          </p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm font-medium ${
              trend.isPositive ? 'text-success-400' : 'text-danger-400'
            }`}>
              {trend.isPositive ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              <span>{Math.abs(trend.value)}%</span>
              <span className="text-surface-500 ml-1">from last period</span>
            </div>
          )}
        </div>
        <div className={`p-3.5 rounded-xl ${colors.iconBg} shadow-lg transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-${color === 'blue' ? 'primary' : color === 'green' ? 'success' : color === 'amber' ? 'warning' : 'danger'}-500/20`}>
          <Icon className={`w-6 h-6 text-white`} />
        </div>
      </div>
    </div>
  );
};
