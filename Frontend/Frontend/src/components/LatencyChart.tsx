import React from "react";

interface LatencyChartProps {
  checks: any[];
  height?: number;
}

export const LatencyChart: React.FC<LatencyChartProps> = ({
  checks,
  height = 300,
}) => {
  const safeChecks = checks
    .map((c) => ({
      responseTime: Number(c.latency),
      checkedAt: c.timestamp ? new Date(c.timestamp) : null,
    }))
    .filter(
      (c) =>
        !isNaN(c.responseTime) &&
        c.checkedAt &&
        !isNaN(c.checkedAt.getTime())
    );

  if (safeChecks.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-surface-400 bg-surface-50 rounded-xl">
        <p className="text-sm">No response time data available</p>
      </div>
    );
  }

  const padding = { top: 20, right: 20, bottom: 50, left: 60 };
  const chartWidth = 800;
  const chartHeight = height - padding.top - padding.bottom;

  const rawMax = Math.max(...safeChecks.map((c) => c.responseTime));
  const maxResponseTime = Math.ceil(rawMax / 50) * 50;

  const getX = (index: number) =>
    (index / (safeChecks.length - 1)) *
      (chartWidth - padding.left - padding.right) +
    padding.left;

  const getY = (responseTime: number) =>
    chartHeight -
    (responseTime / maxResponseTime) * chartHeight +
    padding.top;

  const pathData = safeChecks
    .map((check, index) => {
      const x = getX(index);
      const y = getY(check.responseTime);
      return index === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
    })
    .join(" ");

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const yAxisTicks = 5;
  const yTicks = Array.from({ length: yAxisTicks + 1 }, (_, i) => {
    const value = (maxResponseTime / yAxisTicks) * i;
    return {
      y: getY(value),
      label: Math.round(value),
    };
  });

  const step = Math.max(1, Math.floor(safeChecks.length / 5));
  const xAxisIndexes: number[] = [];
  for (let i = 0; i < safeChecks.length; i += step) {
    xAxisIndexes.push(i);
  }

  return (
    <div className="w-full overflow-x-auto">
      <svg width={chartWidth} height={height} className="mx-auto">
        {/* Y Axis Line */}
        <line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={chartHeight + padding.top}
          stroke="#e2e8f0"
          strokeWidth="1"
        />

        {/* X Axis Line */}
        <line
          x1={padding.left}
          y1={chartHeight + padding.top}
          x2={chartWidth - padding.right}
          y2={chartHeight + padding.top}
          stroke="#e2e8f0"
          strokeWidth="1"
        />

        {/* Y Grid + Labels */}
        {yTicks.map((tick, i) => (
          <g key={i}>
            <line
              x1={padding.left}
              y1={tick.y}
              x2={chartWidth - padding.right}
              y2={tick.y}
              stroke="#f1f5f9"
              strokeWidth="1"
            />
            <text
              x={padding.left - 10}
              y={tick.y}
              textAnchor="end"
              dominantBaseline="middle"
              fill="#64748b"
              fontSize="12"
              fontWeight="500"
            >
              {tick.label}ms
            </text>
          </g>
        ))}

        {/* X Labels */}
        {xAxisIndexes.map((index, i) => (
          <text
            key={i}
            x={getX(index)}
            y={chartHeight + padding.top + 20}
            textAnchor="middle"
            fill="#64748b"
            fontSize="12"
            fontWeight="500"
          >
            {formatDate(safeChecks[index].checkedAt!)}
          </text>
        ))}

        {/* Gradient Definition */}
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Area Fill */}
        <path
          d={`${pathData} L ${getX(safeChecks.length - 1)} ${chartHeight + padding.top} L ${getX(0)} ${chartHeight + padding.top} Z`}
          fill="url(#areaGradient)"
        />

        {/* Line Path */}
        <path
          d={pathData}
          fill="none"
          stroke="url(#lineGradient)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Dots */}
        {safeChecks.map((check, index) => (
          <circle
            key={index}
            cx={getX(index)}
            cy={getY(check.responseTime)}
            r="4"
            fill="white"
            stroke="#0284c7"
            strokeWidth="2"
          />
        ))}

        {/* Y Axis Title */}
        <text
          x={padding.left - 45}
          y={chartHeight / 2 + padding.top}
          textAnchor="middle"
          fill="#475569"
          fontSize="14"
          fontWeight="500"
          transform={`rotate(-90, ${padding.left - 45}, ${
            chartHeight / 2 + padding.top
          })`}
        >
          Response Time (ms)
        </text>
      </svg>
    </div>
  );
};
