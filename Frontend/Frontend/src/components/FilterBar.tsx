import React from 'react';
import { Calendar, Filter, ChevronDown } from 'lucide-react';
import { Website } from '../types/monitoring';

interface FilterBarProps {
  websites: Website[];
  selectedWebsiteId: number | null;
  onWebsiteSelect: (id: number | null) => void;
  dateRange: number;
  onDateRangeChange: (days: number) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  websites,
  selectedWebsiteId,
  onWebsiteSelect,
  dateRange,
  onDateRangeChange,
}) => {
  return (
    <div className="card p-5 relative overflow-hidden">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-50/30 via-transparent to-primary-50/30" />
      
      <div className="relative flex flex-col lg:flex-row gap-5">
        <div className="flex-1">
          <label className="flex items-center text-sm font-semibold text-surface-700 mb-2.5 group">
            <Filter className="w-4 h-4 mr-2 text-primary-500 group-hover:scale-110 transition-transform" />
            Filter by Website
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter className="w-4 h-4 text-surface-400 group-focus-within:text-primary-500 transition-colors" />
            </div>
            <select
              value={selectedWebsiteId ?? -1}
              onChange={(e) => {
                const val = Number(e.target.value);
                onWebsiteSelect(val === -1 ? null : val);
              }}
              className="select pl-10 pr-10 cursor-pointer"
            >
              <option value={-1}>All Websites</option>
              {websites.map((website) => (
                <option key={website.id} value={website.id}>
                  {website.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400 pointer-events-none group-hover:text-primary-500 transition-colors" />
          </div>
        </div>

        <div className="flex-1">
          <label className="flex items-center text-sm font-semibold text-surface-700 mb-2.5 group">
            <Calendar className="w-4 h-4 mr-2 text-primary-500 group-hover:scale-110 transition-transform" />
            Date Range
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Calendar className="w-4 h-4 text-surface-400 group-focus-within:text-primary-500 transition-colors" />
            </div>
            <select
              value={dateRange}
              onChange={(e) => onDateRangeChange(Number(e.target.value))}
              className="select pl-10 pr-10 cursor-pointer"
            >
              <option value={1}>Last 24 Hours</option>
              <option value={7}>Last 7 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400 pointer-events-none group-hover:text-primary-500 transition-colors" />
          </div>
        </div>
      </div>
    </div>
  );
};
