import React from 'react';

export default function CircularGauge({ percentage, size = 160, strokeWidth = 12 }) {
  const normalizedScore = Math.min(100, Math.max(0, Math.round((percentage || 0) <= 1 ? (percentage || 0) * 100 : percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  let colorClass = '#10B981'; // Green
  let textLabel = 'High Confidence';
  if (normalizedScore < 60) {
    colorClass = '#EF4444'; // Red
    textLabel = 'High Hallucination Risk';
  } else if (normalizedScore < 80) {
    colorClass = '#F59E0B'; // Yellow
    textLabel = 'Moderate Confidence';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1E293B"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress Ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colorClass}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Percentage Display */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-white font-mono">{normalizedScore}%</span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">Score</span>
        </div>
      </div>
      <span className="mt-3 text-xs font-semibold px-3 py-1 rounded-full border border-slate-700 bg-slate-900/80 text-slate-300">
        {textLabel}
      </span>
    </div>
  );
}
