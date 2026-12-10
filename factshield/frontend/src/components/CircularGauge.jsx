import React from 'react';

export default function CircularGauge({ percentage, size = 160, strokeWidth = 12 }) {
  const normalizedScore = Math.min(
    100,
    Math.max(0, Math.round((percentage || 0) <= 1 ? (percentage || 0) * 100 : percentage))
  );
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  let strokeColor = '#10B981';
  let badgeClass = 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30';
  let textLabel = 'High Confidence';

  if (normalizedScore < 60) {
    strokeColor = '#EF4444';
    badgeClass = 'text-red-300 bg-red-500/15 border-red-500/30';
    textLabel = 'High Hallucination Risk';
  } else if (normalizedScore < 80) {
    strokeColor = '#F59E0B';
    badgeClass = 'text-amber-300 bg-amber-500/15 border-amber-500/30';
    textLabel = 'Moderate Confidence';
  }

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className="relative inline-flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="transform -rotate-90 drop-shadow-md">
          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#16223B"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress Ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
            style={{ filter: `drop-shadow(0 0 8px ${strokeColor}45)` }}
          />
        </svg>

        {/* Center Percentage Display */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-white font-mono tracking-tight">
            {normalizedScore}%
          </span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-0.5">
            Trust Score
          </span>
        </div>
      </div>

      <span
        className={`mt-3.5 text-xs font-semibold px-3.5 py-1 rounded-full border ${badgeClass}`}
      >
        {textLabel}
      </span>
    </div>
  );
}
