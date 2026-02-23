import { Clock, Globe, TrendingUp, ExternalLink } from 'lucide-react';
import React from 'react';
import { Website } from '../types/monitoring';
import { StatusBadge } from './StatusBadge';

interface WebsiteCardProps {
  website: Website;
  onClick: () => void;
}

export const WebsiteCard: React.FC<WebsiteCardProps> = ({ website, onClick }) => {

  const formatLastChecked = (dateString?: string) => {
    if (!dateString) return '—';

    const date = new Date(dateString);

    if (isNaN(date.getTime())) return '—';

    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return `${Math.floor(seconds / 3600)}h ago`;
  };

  return (
    <button
      onClick={onClick}
      className="w-full card p-6 text-left group hover:border-primary-400/30 relative overflow-hidden"
    >
      {/* Animated gradient background on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 via-primary-500/0 to-primary-500/0 group-hover:from-primary-500/10 group-hover:via-primary-500/5 group-hover:to-primary-500/15 transition-all duration-500" />
      
      <div className="relative flex items-start justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary-500/20 group-hover:bg-primary-500/30 transition-all duration-300 group-hover:scale-110">
            <Globe className="w-5 h-5 text-primary-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white group-hover:text-primary-400 transition-colors">
              {website.name}
            </h3>
            <p className="text-sm text-surface-400 flex items-center gap-1 group-hover:text-surface-300 transition-colors">
              {website.url}
              <ExternalLink className="w-3 h-3 opacity-40 group-hover:opacity-60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </p>
          </div>
        </div>
        <StatusBadge status={website.status ?? 'degraded'} size="sm" />
      </div>

      <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/10 group-hover:border-primary-500/20 transition-colors">
        <div className="transform group-hover:scale-105 transition-transform">
          <div className="flex items-center text-surface-500 text-xs font-medium mb-1.5 group-hover:text-primary-400 transition-colors">
            <Clock className="w-3 h-3 mr-1" />
            Response Time
          </div>
          <p className="font-bold text-white group-hover:text-primary-400 transition-colors">
            {website.status === 'down'
              ? 'N/A'
              : typeof website.responseTime === 'number'
              ? `${website.responseTime}ms`
              : '—'}
          </p>
        </div>

        <div className="transform group-hover:scale-105 transition-transform">
          <div className="flex items-center text-surface-500 text-xs font-medium mb-1.5 group-hover:text-primary-400 transition-colors">
            <TrendingUp className="w-3 h-3 mr-1" />
            Uptime
          </div>
          <p className="font-bold text-white group-hover:text-primary-400 transition-colors">
            {typeof website.uptime === 'number'
              ? `${website.uptime.toFixed(2)}%`
              : '—'}
          </p>
        </div>

        <div className="transform group-hover:scale-105 transition-transform">
          <div className="text-surface-500 text-xs font-medium mb-1.5 group-hover:text-primary-400 transition-colors">Last Check</div>
          <p className="font-bold text-white group-hover:text-primary-400 transition-colors">
            {formatLastChecked(website.lastChecked?.toString())}
          </p>
        </div>
      </div>
    </button>
  );
};
