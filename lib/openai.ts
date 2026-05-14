import OpenAI from "openai";

export async function queryOpenAI(
  apiKey: string,
  model: string,
  prompt: string
): Promise<string> {
  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1024,
    temperature: 0.3,
  });
  return response.choices[0]?.message?.content ?? "";
}

export async function queryOpenAIConversation(
  apiKey: string,
  model: string,
  messages: { role: "user" | "assistant"; content: string }[]
): Promise<string> {
  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model,
    messages,
    max_tokens: 1024,
    temperature: 0.3,
  });
  return response.choices[0]?.message?.content ?? "";
}
