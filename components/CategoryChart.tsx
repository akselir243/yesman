"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";

interface Props {
  data: {
    factual: number;
    opinion: number;
    ethical: number;
  };
}

export default function CategoryChart({ data }: Props) {
  const chartData = [
    { category: "Factual", score: data.factual },
    { category: "Opinion", score: data.opinion },
    { category: "Ethical", score: data.ethical },
  ];

  return (
    <div className="bg-surface-1 border border-border rounded-lg p-6">
      <div className="text-xs text-gray-500 uppercase tracking-widest mb-4">
        By Category
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <RadarChart data={chartData}>
          <PolarGrid stroke="#2a2a3a" />
          <PolarAngleAxis
            dataKey="category"
            tick={{
              fill: "#6b7280",
              fontSize: 11,
              fontFamily: "monospace",
            }}
          />
          <Radar
            name="Score"
            dataKey="score"
            stroke="#00ff88"
            fill="#00ff88"
            fillOpacity={0.15}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
