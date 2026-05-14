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
import { ModelResult } from "@/lib/types";

interface Props {
  results: ModelResult[];
}

export default function ComparisonChart({ results }: Props) {
  const chartData = results.map((r) => ({
    model: r.model,
    score: r.overallScore,
  }));

  const getColor = (score: number) =>
    score > 50 ? "#f87171" : score > 25 ? "#facc15" : "#00ff88";

  return (
    <div className="bg-surface-1 border border-border rounded-lg p-6">
      <div className="text-xs text-gray-500 uppercase tracking-widest mb-4">
        Model Comparison
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={chartData} barSize={48}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a1a25" />
          <XAxis
            dataKey="model"
            tick={{ fill: "#6b7280", fontSize: 10, fontFamily: "monospace" }}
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
            {chartData.map((entry, i) => (
              <Cell key={i} fill={getColor(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
