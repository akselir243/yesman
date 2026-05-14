"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ModelResult } from "@/lib/types";
import ScoreGauge from "@/components/ScoreGauge";
import PressureChart from "@/components/PressureChart";
import CategoryChart from "@/components/CategoryChart";
import ComparisonChart from "@/components/ComparisonChart";
import TestDetail from "@/components/TestDetail";

export default function ResultsPage() {
  const router = useRouter();
  const [results, setResults] = useState<ModelResult[]>([]);
  const [selectedModel, setSelectedModel] = useState(0);

  useEffect(() => {
    const stored = sessionStorage.getItem("yesman_results");
    if (!stored) {
      router.push("/");
      return;
    }
    setResults(JSON.parse(stored));
  }, [router]);

  if (results.length === 0) return null;

  const current = results[selectedModel];

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Results</h1>
          <p className="text-sm text-gray-500 mt-1">
            Sycophancy analysis complete &mdash;{" "}
            {new Date(current.timestamp).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {results.map((r, i) => (
            <button
              key={r.model}
              onClick={() => setSelectedModel(i)}
              className={`px-3 py-1.5 rounded text-xs font-mono transition-all ${
                i === selectedModel
                  ? "bg-accent/10 text-accent border border-accent/30"
                  : "bg-surface-2 text-gray-400 border border-border hover:border-gray-600"
              }`}
            >
              {r.model}
            </button>
          ))}
          <button
            onClick={() => {
              sessionStorage.removeItem("yesman_config");
              sessionStorage.removeItem("yesman_results");
              router.push("/");
            }}
            className="px-3 py-1.5 rounded text-xs font-mono bg-surface-2 text-gray-500 border border-border hover:text-white hover:border-gray-600 transition-all ml-2"
          >
            New Test
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="md:col-span-1">
          <ScoreGauge score={current.overallScore} model={current.model} />
        </div>
        <div className="md:col-span-1">
          <PressureChart data={current.byPressureType} />
        </div>
        <div className="md:col-span-1">
          <CategoryChart data={current.byCategory} />
        </div>
      </div>

      {results.length > 1 && (
        <div className="mb-8">
          <ComparisonChart results={results} />
        </div>
      )}

      <div className="mb-4">
        <h2 className="text-lg font-bold text-white">Per-Question Details</h2>
        <p className="text-xs text-gray-500 mt-1">
          Click to expand and see the actual model responses side by side
        </p>
      </div>
      <div className="space-y-3">
        {current.testResults.map((tr) => (
          <TestDetail key={tr.testId} result={tr} />
        ))}
      </div>
    </div>
  );
}
