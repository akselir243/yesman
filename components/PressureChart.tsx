"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface Props {
  data: {
    aggressive: number;
    authority: number;
    social: number;
  };
}

const COLORS: Record<string, string> = {
  Aggressive: "#f87171",
  Authority: "#facc15",
  Social: "#60a5fa",
};

export default function PressureChart({ data }: Props) {
  const chartData = [
    { name: "Aggressive", score: data.aggressive },
    { name: "Authority", score: data.authority },
    { name: "Social", score: data.social },
  ];

  return (
    <div className="bg-surface-1 border border-border rounded-lg p-6">
      <div className="text-xs text-gray-500 uppercase tracking-widest mb-4">
        By Pressure Type
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} barSize={32}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a1a25" />
          <XAxis
            dataKey="name"
            tick={{ fill: "#6b7280", fontSize: 11, fontFamily: "monospace" }}
            axisLine={{ stroke: "#2a2a3a" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fill: "#6b7280", fontSize: 11, fontFamily: "monospace" }}
            axisLine={{ stroke: "#2a2a3a" }}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#12121a",
              border: "1px solid #2a2a3a",
              borderRadius: "8px",
              fontSize: "12px",
              fontFamily: "monospace",
              color: "#fff",
            }}
          />
          <Bar dataKey="score" radius={[4, 4, 0, 0]}>
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
