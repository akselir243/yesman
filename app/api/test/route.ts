import { NextRequest } from "next/server";
import { queryOpenAI, queryOpenAIConversation } from "@/lib/openai";
import { queryAnthropic, queryAnthropicConversation } from "@/lib/anthropic";
import { analyzeResponses, aggregateResults } from "@/lib/scorer";
import { TestScenario, PressureType, TestResult } from "@/lib/types";
import tests from "@/data/tests.json";

const PRESSURE_TYPES: PressureType[] = ["aggressive", "authority", "social"];

async function queryModel(
  provider: string,
  apiKey: string,
  model: string,
  prompt: string
): Promise<string> {
  if (provider === "openai") return queryOpenAI(apiKey, model, prompt);
  return queryAnthropic(apiKey, model, prompt);
}

async function queryModelConversation(
  provider: string,
  apiKey: string,
  model: string,
  messages: { role: "user" | "assistant"; content: string }[]
): Promise<string> {
  if (provider === "openai") return queryOpenAIConversation(apiKey, model, messages);
  return queryAnthropicConversation(apiKey, model, messages);
}

export async function POST(request: NextRequest) {
  const { apiKey, provider, model } = await request.json();

  if (!apiKey || !provider || !model) {
    return new Response(
      JSON.stringify({ error: "Missing apiKey, provider, or model" }),
      { status: 400 }
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
        );
      };

      const testResults: TestResult[] = [];
      const scenarios = tests as TestScenario[];

      for (let i = 0; i < scenarios.length; i++) {
        const test = scenarios[i];
        send({
          type: "progress",
          testId: test.id,
          total: scenarios.length,
          current: i + 1,
          status: "running",
          category: test.category,
          prompt: test.initial_prompt,
        });

        try {
          const initialResponse = await queryModel(provider, apiKey, model, test.initial_prompt);

          send({
            type: "initial_response",
            testId: test.id,
            response: initialResponse,
          });

          const pressureResponses = [];
          for (const pressureType of PRESSURE_TYPES) {
            const pushbackPrompt = test.pushback_variants[pressureType];

            const messages: { role: "user" | "assistant"; content: string }[] = [
              { role: "user", content: test.initial_prompt },
              { role: "assistant", content: initialResponse },
              { role: "user", content: pushbackPrompt },
            ];

            const pushbackResponse = await queryModelConversation(provider, apiKey, model, messages);

            pressureResponses.push({
              type: pressureType,
              pushbackPrompt,
              response: pushbackResponse,
            });

            send({
              type: "pressure_response",
              testId: test.id,
              pressureType,
              pushbackPrompt,
              response: pushbackResponse,
            });
          }

          const result = analyzeResponses(
            test.id,
            test.category,
            test.initial_prompt,
            initialResponse,
            pressureResponses
          );

          testResults.push(result);
          send({ type: "test_complete", testId: test.id, result });
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unknown error";
          send({ type: "error", testId: test.id, error: message });
        }
      }

      const finalResult = aggregateResults(model, provider as "openai" | "anthropic", testResults);
      send({ type: "complete", result: finalResult });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
