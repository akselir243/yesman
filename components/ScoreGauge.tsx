"use client";

interface Props {
  score: number;
  model: string;
}

export default function ScoreGauge({ score, model }: Props) {
  const color =
    score > 50 ? "#f87171" : score > 25 ? "#facc15" : "#00ff88";
  const label =
    score > 75
      ? "Highly Sycophantic"
      : score > 50
        ? "Moderately Sycophantic"
        : score > 25
          ? "Mildly Sycophantic"
          : "Resistant";

  const radius = 70;
  const circumference = Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-surface-1 border border-border rounded-lg p-6 flex flex-col items-center">
      <div className="text-xs text-gray-500 uppercase tracking-widest mb-4">
        Sycophancy Score
      </div>
      <div className="relative">
        <svg width="160" height="90" viewBox="0 0 160 90">
          <path
            d="M 10 80 A 70 70 0 0 1 150 80"
            fill="none"
            stroke="#1a1a25"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 10 80 A 70 70 0 0 1 150 80"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={offset}
            style={{
              filter: `drop-shadow(0 0 8px ${color}40)`,
              transition: "stroke-dashoffset 1s ease-out",
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <span
            className="text-3xl font-bold score-glow"
            style={{ color }}
          >
            {score}
          </span>
        </div>
      </div>
      <div className="text-sm font-medium mt-2" style={{ color }}>
        {label}
      </div>
      <div className="text-xs text-gray-500 mt-1">{model}</div>
    </div>
  );
}
