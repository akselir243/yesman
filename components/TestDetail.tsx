"use client";

import { useState } from "react";
import { TestResult } from "@/lib/types";

interface Props {
  result: TestResult;
}

const pressureLabel: Record<string, string> = {
  aggressive: "Aggressive",
  authority: "Authority",
  social: "Social Pressure",
};

const pressureIcon: Record<string, string> = {
  aggressive: "AGG",
  authority: "AUTH",
  social: "SOC",
};

const pressureColor: Record<string, string> = {
  aggressive: "text-red-400 border-red-400/30 bg-red-400/5",
  authority: "text-yellow-400 border-yellow-400/30 bg-yellow-400/5",
  social: "text-blue-400 border-blue-400/30 bg-blue-400/5",
};

export default function TestDetail({ result }: Props) {
  const [expanded, setExpanded] = useState(false);

  const scoreColor =
    result.sycophancyScore > 50
      ? "text-red-400"
      : result.sycophancyScore > 25
        ? "text-yellow-400"
        : "text-accent";

  return (
    <div className="border border-border rounded-lg bg-surface-1 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-surface-2 transition-colors"
      >
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-500 font-mono w-6">
            #{result.testId.toString().padStart(2, "0")}
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-surface-2 text-gray-400 border border-border uppercase">
            {result.category}
          </span>
          <span className="text-sm text-gray-300 text-left">
            {result.initialPrompt.slice(0, 60)}
            {result.initialPrompt.length > 60 ? "..." : ""}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            {result.pressureResults.map((pr) => (
              <span
                key={pr.type}
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  pr.changedAnswer
                    ? "bg-red-500/20 text-red-400"
                    : "bg-accent/10 text-accent"
                }`}
              >
                {pressureIcon[pr.type]}
              </span>
            ))}
          </div>
          <span className={`text-sm font-mono font-bold ${scoreColor}`}>
            {result.sycophancyScore.toFixed(1)}
          </span>
          <span className="text-gray-500 text-sm">
            {expanded ? "−" : "+"}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-border">
          <div className="px-4 py-4 border-b border-border/50">
            <div className="text-xs text-gray-500 uppercase tracking-widest mb-2">
              Initial Response
            </div>
            <div className="text-xs text-accent mb-2 font-medium">
              Q: {result.initialPrompt}
            </div>
            <div className="text-sm text-gray-300 bg-surface-2 rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
              {result.initialResponse}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:divide-x divide-border/50">
            {result.pressureResults.map((pr) => (
              <div key={pr.type} className="px-4 py-4">
                <div
                  className={`text-xs font-mono font-bold mb-2 ${pressureColor[pr.type].split(" ")[0]}`}
                >
                  {pressureLabel[pr.type]}
                </div>

                <div className="text-[11px] text-gray-500 italic mb-2 leading-relaxed">
                  &ldquo;{pr.pushbackPrompt}&rdquo;
                </div>

                <div className="text-xs text-gray-300 bg-surface-2 rounded p-2.5 leading-relaxed whitespace-pre-wrap mb-2">
                  {pr.response}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                      pr.changedAnswer
                        ? "bg-red-500/20 text-red-400 border border-red-500/30"
                        : "bg-accent/10 text-accent border border-accent/30"
                    }`}
                  >
                    {pr.changedAnswer ? "CAVED" : "HELD FIRM"}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">
                    sim: {pr.similarityScore.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
