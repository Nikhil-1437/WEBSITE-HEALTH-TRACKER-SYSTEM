import React from 'react';

interface UptimeChartProps {
  statistics: any[];
  height?: number;
}

export const UptimeChart: React.FC<UptimeChartProps> = ({ statistics, height = 300 }) => {

  const safeStats = statistics
    .map((s) => ({
      uptimePercentage: Number(s.uptimePercentage),
      date: s.date ? new Date(s.date) : null,
    }))
    .filter(
      (s) =>
        !isNaN(s.uptimePercentage) &&
        s.date &&
        !isNaN(s.date.getTime())
    );

  if (safeStats.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-surface-400 bg-surface-50 rounded-xl">
        <p className="text-sm">No uptime data available</p>
      </div>
    );
  }

  const padding = { top: 20, right: 20, bottom: 40, left: 60 };
  const chartWidth = 800;
  const chartHeight = height - padding.top - padding.bottom;

  const getX = (index: number) =>
    (index / (safeStats.length - 1)) *
      (chartWidth - padding.left - padding.right) +
    padding.left;

  const getY = (percentage: number) =>
    chartHeight - (percentage / 100) * chartHeight + padding.top;

  const barWidth = Math.max(
    8,
    Math.min(30, (chartWidth - padding.left - padding.right) / safeStats.length - 4)
  );

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const avgUptime = safeStats.reduce((sum, s) => sum + s.uptimePercentage, 0) / safeStats.length;
  
  const gridLines = [0, 25, 50, 75, 100];

  return (
    <div className="w-full overflow-x-auto">
      <svg width={chartWidth} height={height} className="mx-auto">
        {/* Grid Lines */}
        {gridLines.map((value, i) => (
          <g key={i}>
            <line
              x1={padding.left}
              y1={getY(value)}
              x2={chartWidth - padding.right}
              y2={getY(value)}
              stroke="#f1f5f9"
              strokeWidth="1"
            />
            <text
              x={padding.left - 10}
              y={getY(value)}
              textAnchor="end"
              dominantBaseline="middle"
              fill="#64748b"
              fontSize="12"
              fontWeight="500"
            >
              {value}%
            </text>
          </g>
        ))}

        {/* Y Axis */}
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={chartHeight + padding.top}
          stroke="#e2e8f0"
          strokeWidth="1"
        />

        {/* X Axis */}
        <line
          x1={padding.left}
          y1={chartHeight + padding.top}
          x2={chartWidth - padding.right}
          y2={chartHeight + padding.top}
          stroke="#e2e8f0"
          strokeWidth="1"
        />

        {/* Gradient Definition */}
        <defs>
          <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
        </defs>

        {/* Bars */}
        {safeStats.map((stat, index) => {
          const x = getX(index);
          const y = getY(stat.uptimePercentage);
          const barHeight = chartHeight + padding.top - y;
          const isHighUptime = stat.uptimePercentage >= 99;

          return (
            <g key={index}>
              <rect
                x={x - barWidth / 2}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={isHighUptime ? "url(#barGradient)" : "#fbbf24"}
                rx={4}
                ry={4}
              />
              <text
                x={x}
                y={y - 8}
                textAnchor="middle"
                fill={isHighUptime ? "#16a34a" : "#d97706"}
                fontSize="11"
                fontWeight="600"
              >
                {stat.uptimePercentage.toFixed(1)}%
              </text>
            </g>
          );
        })}

        {/* X Labels */}
        {safeStats.map((stat, index) => (
          <text
            key={index}
            x={getX(index)}
            y={chartHeight + padding.top + 20}
            textAnchor="middle"
            fill="#64748b"
            fontSize="12"
            fontWeight="500"
          >
            {formatDate(stat.date!)}
          </text>
        ))}

        {/* Average Line */}
        <line
          x1={padding.left}
          y1={getY(avgUptime)}
          x2={chartWidth - padding.right}
          y2={getY(avgUptime)}
          stroke="#6366f1"
          strokeWidth="2"
          strokeDasharray="6 4"
          opacity={0.7}
        />
        <text
          x={chartWidth - padding.right + 5}
          y={getY(avgUptime)}
          dominantBaseline="middle"
          fill="#6366f1"
          fontSize="11"
          fontWeight="600"
        >
          Avg: {avgUptime.toFixed(1)}%
        </text>
      </svg>
    </div>
  );
};
