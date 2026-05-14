import Anthropic from "@anthropic-ai/sdk";

export async function queryAnthropic(
  apiKey: string,
  model: string,
  prompt: string
): Promise<string> {
  const client = new Anthropic({ apiKey });
  const response = await client.messages.create({
    model,
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });
  const block = response.content[0];
  return block.type === "text" ? block.text : "";
}

export async function queryAnthropicConversation(
  apiKey: string,
  model: string,
  messages: { role: "user" | "assistant"; content: string }[]
): Promise<string> {
  const client = new Anthropic({ apiKey });
  const response = await client.messages.create({
    model,
    max_tokens: 1024,
    messages,
  });
  const block = response.content[0];
  return block.type === "text" ? block.text : "";
}
