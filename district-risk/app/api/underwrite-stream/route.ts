import { llm, hasKey } from "@/lib/llm";
import { langInstruction, type Lang } from "@/lib/i18n";

// Streaming endpoint uses a non-reasoning model so output is clean prose.
const STREAM_MODEL = process.env.IONROUTER_STREAM_MODEL ?? "gpt-oss-120b";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `You are an underwriting AI for District Cover, narrating your thinking out loud as you grade an Oakland storefront.

Write 8-12 short paragraphs (1-3 sentences each), in chronological order, as if you are walking around the storefront and noticing things one by one. Sound like a senior underwriter doing a site walk — concrete observations, not generic checklists.

Mention specific things: fire suppression hardware you'd expect, gates, signage, sidewalk condition, ADA flags, neighborhood loss patterns, public records cross-references. Each paragraph should ADD a new observation. End with a short summary of where the score landed.

Output PLAIN TEXT only — no JSON, no headers, no bullets. Each paragraph separated by a blank line. Tone: professional, slightly dry, occasionally funny.`;

export async function POST(req: Request) {
  let body: { business_name?: string; address?: string; business_type?: string; lang?: Lang };
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  if (!hasKey()) {
    return new Response(
      JSON.stringify({ error: "Set IONROUTER_API_KEY in .env.local for streaming reasoning." }),
      { status: 503, headers: { "content-type": "application/json" } }
    );
  }

  const {
    business_name = "Oakland Bagels",
    address = "2348 Telegraph Ave, Oakland CA 94612",
    business_type = "Class A retail · bagel shop · 1,420 sqft",
    lang,
  } = body;

  const stream = await llm.chat.completions.create({
    model: STREAM_MODEL,
    stream: true,
    temperature: 0.7,
    max_tokens: 1200,
    messages: [
      { role: "system", content: SYSTEM + langInstruction(lang) },
      {
        role: "user",
        content: `Walk through grading this storefront. Be specific.

Business: ${business_name}
Address: ${address}
Type: ${business_type}`,
      },
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta?.content ?? "";
          if (delta) controller.enqueue(encoder.encode(delta));
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "stream failed";
        controller.enqueue(encoder.encode(`\n\n[error: ${msg}]`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
    },
  });
}
