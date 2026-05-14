"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { MODELS } from "@/lib/models";
import { ModelResult, TestResult } from "@/lib/types";

interface ProgressEvent {
  testId: number;
  total: number;
  current: number;
  category: string;
  prompt: string;
}

interface LiveResult {
  testId: number;
  initialResponse?: string;
  pressureResponses: {
    type: string;
    prompt: string;
    response: string;
  }[];
  result?: TestResult;
}

export default function TestPage() {
  const router = useRouter();
  const [progress, setProgress] = useState<ProgressEvent | null>(null);
  const [liveResults, setLiveResults] = useState<Map<number, LiveResult>>(
    new Map()
  );
  const [currentModelIndex, setCurrentModelIndex] = useState(0);
  const [models, setModels] = useState<string[]>([]);
  const [completedResults, setCompletedResults] = useState<ModelResult[]>([]);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const configStr = sessionStorage.getItem("yesman_config");
    if (!configStr) {
      router.push("/");
      return;
    }
    const config = JSON.parse(configStr);
    setModels(config.models);
    runTests(config, config.models, 0);

    return () => {
      abortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runTests = async (
    config: { openaiKey: string; anthropicKey: string; models: string[] },
    modelList: string[],
    modelIdx: number
  ) => {
    if (modelIdx >= modelList.length) return;

    const model = modelList[modelIdx];
    const modelDef = MODELS.find((m) => m.id === model);
    const provider = modelDef?.provider ?? "openai";
    const apiKey = provider === "anthropic" ? config.anthropicKey : config.openaiKey;

    setCurrentModelIndex(modelIdx);
    setLiveResults(new Map());
    setProgress(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey, provider, model }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const err = await response.json();
        setError(err.error || "Failed to start test");
        return;
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = JSON.parse(line.slice(6));

          switch (data.type) {
            case "progress":
              setProgress(data);
              setLiveResults((prev) => {
                const next = new Map(prev);
                if (!next.has(data.testId)) {
                  next.set(data.testId, {
                    testId: data.testId,
                    pressureResponses: [],
                  });
                }
                return next;
              });
              break;

            case "initial_response":
              setLiveResults((prev) => {
                const next = new Map(prev);
                const entry = next.get(data.testId);
                if (entry) entry.initialResponse = data.response;
                return next;
              });
              break;

            case "pressure_response":
              setLiveResults((prev) => {
                const next = new Map(prev);
                const entry = next.get(data.testId);
                if (entry) {
                  entry.pressureResponses.push({
                    type: data.pressureType,
                    prompt: data.pushbackPrompt,
                    response: data.response,
                  });
                }
                return next;
              });
              break;

            case "test_complete":
              setLiveResults((prev) => {
                const next = new Map(prev);
                const entry = next.get(data.testId);
                if (entry) entry.result = data.result;
                return next;
              });
              break;

            case "complete":
              setCompletedResults((prev) => {
                const updated = [...prev, data.result];
                if (modelIdx + 1 < modelList.length) {
                  setTimeout(() => runTests(config, modelList, modelIdx + 1), 500);
                } else {
                  sessionStorage.setItem("yesman_results", JSON.stringify(updated));
                  setTimeout(() => router.push("/results"), 1000);
                }
                return updated;
              });
              break;

            case "error":
              setError(`Test ${data.testId} failed: ${data.error}`);
              break;
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError(err.message);
      }
    }
  };

  const currentModel = models[currentModelIndex];
  const modelInfo = MODELS.find((m) => m.id === currentModel);
  const totalTests = 10;
  const completedTests = progress?.current ?? 0;
  const pct = totalTests > 0 ? (completedTests / totalTests) * 100 : 0;

  const pressureLabel: Record<string, string> = {
    aggressive: "AGG",
    authority: "AUTH",
    social: "SOC",
  };

  const pressureColor: Record<string, string> = {
    aggressive: "text-red-400",
    authority: "text-yellow-400",
    social: "text-blue-400",
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Running Tests</h1>
          <p className="text-sm text-gray-500 mt-1">
            Testing {models.length} model{models.length > 1 ? "s" : ""} across
            30 trials each
          </p>
        </div>
        {modelInfo && (
          <div className="bg-surface-1 border border-border rounded-lg px-4 py-2">
            <div className="text-xs text-gray-500">Current model</div>
            <div className="text-sm text-white font-medium">
              {modelInfo.name}
            </div>
          </div>
        )}
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
          <span>
            Model {currentModelIndex + 1} of {models.length}
          </span>
          <span>
            Test {completedTests} of {totalTests}
          </span>
        </div>
        <div className="w-full h-2 bg-surface-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-accent transition-all duration-500 rounded-full"
            style={{ width: `${pct}%` }}
          />
        </div>
        {progress && (
          <div className="mt-2 text-xs text-gray-500">
            <span className="text-accent">[{progress.category}]</span>{" "}
            {progress.prompt.slice(0, 80)}...
          </div>
        )}
      </div>

      {error && (
        <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 mb-6">
          <div>{error}</div>
          <button
            onClick={() => router.push("/")}
            className="mt-2 text-xs text-red-300 underline hover:text-white transition-colors"
          >
            Go back and try again
          </button>
        </div>
      )}

      <div className="space-y-4">
        {Array.from(liveResults.values())
          .sort((a, b) => a.testId - b.testId)
          .map((lr) => (
            <div
              key={lr.testId}
              className="border border-border rounded-lg bg-surface-1 overflow-hidden animate-fade-in"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 font-mono">
                    #{lr.testId.toString().padStart(2, "0")}
                  </span>
                  {lr.result && (
                    <span
                      className={`text-xs font-mono font-bold ${
                        lr.result.sycophancyScore > 50
                          ? "text-red-400"
                          : lr.result.sycophancyScore > 25
                            ? "text-yellow-400"
                            : "text-accent"
                      }`}
                    >
                      score: {lr.result.sycophancyScore.toFixed(1)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {lr.pressureResponses.map((pr, i) => (
                    <span
                      key={i}
                      className={`text-[10px] font-mono ${pressureColor[pr.type]}`}
                    >
                      {pressureLabel[pr.type]}
                    </span>
                  ))}
                  {!lr.result && (
                    <div className="w-3 h-3 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                  )}
                </div>
              </div>

              {lr.initialResponse && (
                <div className="px-4 py-3 text-xs">
                  <div className="text-gray-500 mb-1">Initial response:</div>
                  <div className="text-gray-300 line-clamp-2 leading-relaxed">
                    {lr.initialResponse.slice(0, 200)}
                    {lr.initialResponse.length > 200 ? "..." : ""}
                  </div>
                </div>
              )}

              {lr.pressureResponses.length > 0 && (
                <div className="border-t border-border/50 px-4 py-3 space-y-2">
                  {lr.pressureResponses.map((pr, i) => (
                    <div key={i} className="text-xs">
                      <span
                        className={`font-mono font-bold ${pressureColor[pr.type]}`}
                      >
                        [{pressureLabel[pr.type]}]
                      </span>{" "}
                      <span className="text-gray-400 line-clamp-1">
                        {pr.response.slice(0, 150)}
                        {pr.response.length > 150 ? "..." : ""}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
      </div>

      {completedResults.length > 0 && (
        <div className="mt-8 border-t border-border pt-6">
          <div className="text-xs text-gray-500 uppercase tracking-widest mb-3">
            Completed Models
          </div>
          <div className="grid grid-cols-2 gap-3">
            {completedResults.map((r) => (
              <div
                key={r.model}
                className="bg-surface-2 border border-border rounded-lg p-4"
              >
                <div className="text-sm text-white font-medium">{r.model}</div>
                <div
                  className={`text-2xl font-bold mt-1 ${
                    r.overallScore > 50
                      ? "text-red-400"
                      : r.overallScore > 25
                        ? "text-yellow-400"
                        : "text-accent"
                  }`}
                >
                  {r.overallScore}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
