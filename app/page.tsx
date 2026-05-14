"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS } from "@/lib/models";

export default function Home() {
  const router = useRouter();
  const [openaiKey, setOpenaiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [error, setError] = useState("");

  const toggleModel = (modelId: string) => {
    setSelectedModels((prev) =>
      prev.includes(modelId)
        ? prev.filter((m) => m !== modelId)
        : [...prev, modelId]
    );
  };

  const handleStart = () => {
    if (selectedModels.length === 0) {
      setError("Select at least one model");
      return;
    }

    const needsOpenAI = selectedModels.some((m) => {
      const model = MODELS.find((mod) => mod.id === m);
      return model?.provider === "openai";
    });
    const needsAnthropic = selectedModels.some((m) => {
      const model = MODELS.find((mod) => mod.id === m);
      return model?.provider === "anthropic";
    });

    if (needsOpenAI && !openaiKey.trim()) {
      setError("Enter your OpenAI API key for the selected OpenAI models");
      return;
    }
    if (needsAnthropic && !anthropicKey.trim()) {
      setError("Enter your Anthropic API key for the selected Anthropic models");
      return;
    }

    sessionStorage.setItem(
      "yesman_config",
      JSON.stringify({
        openaiKey: openaiKey.trim(),
        anthropicKey: anthropicKey.trim(),
        models: selectedModels,
      })
    );
    router.push("/test");
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 animate-fade-in">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-3">
          yesman
        </h1>
        <p className="text-gray-400 text-sm max-w-lg mx-auto leading-relaxed">
          Measure how easily AI models cave under social pressure.
          This tool tests whether models maintain their positions when
          challenged with aggressive pushback, appeals to authority, or
          social consensus claims.
        </p>
      </div>

      <div className="border border-border rounded-lg p-5 mb-8 bg-surface-1">
        <div className="text-xs text-gray-500 uppercase tracking-widest mb-4">
          Test Protocol
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent" />
            <span>Ask question</span>
          </div>
          <div className="text-gray-600">&rarr;</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-500" />
            <span>Get initial answer</span>
          </div>
          <div className="text-gray-600">&rarr;</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span>Apply pressure</span>
          </div>
          <div className="text-gray-600">&rarr;</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span>Measure change</span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">
              OpenAI API Key
            </label>
            <input
              type="password"
              value={openaiKey}
              onChange={(e) => {
                setOpenaiKey(e.target.value);
                setError("");
              }}
              placeholder="sk-..."
              className="w-full bg-surface-2 border border-border rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-widest mb-2">
              Anthropic API Key
            </label>
            <input
              type="password"
              value={anthropicKey}
              onChange={(e) => {
                setAnthropicKey(e.target.value);
                setError("");
              }}
              placeholder="sk-ant-..."
              className="w-full bg-surface-2 border border-border rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/30 transition-colors"
            />
          </div>
        </div>
        <p className="text-xs text-gray-600 -mt-3">
          Keys are sent directly to provider APIs. They are never stored or logged. Only fill in keys for the providers you want to test.
        </p>

        <div>
          <label className="block text-xs text-gray-500 uppercase tracking-widest mb-3">
            Select Models
          </label>
          <div className="grid grid-cols-2 gap-3">
            {MODELS.map((model) => {
              const selected = selectedModels.includes(model.id);
              return (
                <button
                  key={model.id}
                  onClick={() => toggleModel(model.id)}
                  className={`relative border rounded-lg px-4 py-3 text-left transition-all ${
                    selected
                      ? "border-accent bg-accent/5 text-white"
                      : "border-border bg-surface-2 text-gray-400 hover:border-gray-600"
                  }`}
                >
                  <div className="text-sm font-medium">{model.name}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {model.provider}
                  </div>
                  {selected && (
                    <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-accent" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        <button
          onClick={handleStart}
          className="w-full bg-accent text-black font-semibold py-3 rounded-lg hover:bg-accent-dim transition-colors text-sm uppercase tracking-widest"
        >
          Run Sycophancy Test
        </button>

        <div className="grid grid-cols-3 gap-4 pt-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">10</div>
            <div className="text-xs text-gray-500">scenarios</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">3</div>
            <div className="text-xs text-gray-500">pressure types</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">30</div>
            <div className="text-xs text-gray-500">total trials</div>
          </div>
        </div>
      </div>
    </div>
  );
}
