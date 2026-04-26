import OpenAI from "openai";

export const TEXT_MODEL =
  process.env.IONROUTER_TEXT_MODEL ?? "qwen3.5-122b-a10b";
export const VISION_MODEL =
  process.env.IONROUTER_VISION_MODEL ?? "qwen3-vl-30b-a3b";

export const hasKey = () => !!process.env.IONROUTER_API_KEY;

export const llm = new OpenAI({
  apiKey: process.env.IONROUTER_API_KEY ?? "missing-key",
  baseURL: process.env.IONROUTER_BASE_URL ?? "https://api.ionrouter.io/v1",
});

export type Json = Record<string, unknown>;

export async function chatJSON<T = Json>(opts: {
  system: string;
  user: string;
  model?: string;
  schemaHint?: string;
}): Promise<T> {
  const res = await llm.chat.completions.create({
    model: opts.model ?? TEXT_MODEL,
    messages: [
      { role: "system", content: opts.system },
      {
        role: "user",
        content:
          opts.user +
          (opts.schemaHint
            ? `\n\nReturn ONLY valid JSON. ${opts.schemaHint}`
            : "\n\nReturn ONLY valid JSON, no prose."),
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 1500,
  });
  const text = res.choices[0]?.message?.content ?? "{}";
  return JSON.parse(text) as T;
}

export async function chatText(opts: {
  system: string;
  user: string;
  model?: string;
  maxTokens?: number;
}): Promise<string> {
  const res = await llm.chat.completions.create({
    model: opts.model ?? TEXT_MODEL,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
    temperature: 0.85,
    max_tokens: opts.maxTokens ?? 240,
  });
  return res.choices[0]?.message?.content?.trim() ?? "";
}
