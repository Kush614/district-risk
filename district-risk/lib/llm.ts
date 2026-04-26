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
  maxTokens?: number;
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
    temperature: 0.4,
    max_tokens: opts.maxTokens ?? 1500,
  });
  const text = res.choices[0]?.message?.content ?? "{}";
  return JSON.parse(text) as T;
}

export async function visionJSON<T = Json>(opts: {
  system: string;
  user: string;
  imageBase64: string;
  mediaType: string;
  schemaHint?: string;
}): Promise<T> {
  const res = await llm.chat.completions.create({
    model: VISION_MODEL,
    messages: [
      { role: "system", content: opts.system },
      {
        role: "user",
        content: [
          {
            type: "image_url",
            image_url: {
              url: `data:${opts.mediaType};base64,${opts.imageBase64}`,
            },
          },
          {
            type: "text",
            text:
              opts.user +
              (opts.schemaHint
                ? `\n\nReturn ONLY valid JSON. ${opts.schemaHint}`
                : "\n\nReturn ONLY valid JSON, no prose."),
          },
        ],
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
    max_tokens: 1500,
  });
  const text = res.choices[0]?.message?.content ?? "{}";
  return JSON.parse(text) as T;
}
