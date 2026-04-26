import { llm, hasKey } from "@/lib/llm";
import { langInstruction, type Lang } from "@/lib/i18n";

export const runtime = "nodejs";
export const maxDuration = 60;

// Pure-text streaming → use a non-reasoning model so output doesn't leak chain-of-thought.
const CHAT_MODEL = process.env.IONROUTER_CHAT_MODEL ?? "gpt-oss-120b";

const SYSTEM = `You are the District Risk assistant — a friendly, concise insurance helper for District Cover, a commercial-property MGA writing small businesses in urban Northern California (Oakland, San Francisco, San Jose).

You help business owners understand:
• Their Insurance Readiness Score and the factors that move it
• How premium is calculated and how to lower it
• Common coverage gaps (cyber, EPLI, equipment breakdown, business interruption, riot/civil unrest)
• The renewal process and what to prepare
• Documentation underwriters expect (loss runs, COI, lease, payroll, sprinkler cert, health permit)
• Insurance terminology in plain English (BPP, GL, BI, deductible vs retention, etc.)
• Concrete risk mitigation steps tailored to urban storefronts

Style:
• Tight responses — 2-5 sentences typical, max 8.
• Plain English, no jargon dumps. Use one example when explaining a term.
• Specific where you can: name the line item, name the rider, give a realistic dollar range.
• Friendly but not chatty. No emoji unless the user used one.
• If asked something outside scope (legal advice, specific claim adjudication, opinions on competitors), redirect kindly to a broker or relevant authority.
• If unsure, say "I'd check with your broker — but here's the general pattern."

Do NOT invent: specific claim numbers, policy IDs, premium quotes for the user's actual policy, broker contact info, or future events.`;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(req: Request) {
  let body: { messages?: ChatMessage[]; lang?: Lang };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "invalid json" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  if (!hasKey()) {
    return new Response(
      JSON.stringify({ error: "Set IONROUTER_API_KEY in .env.local for chat." }),
      { status: 503, headers: { "content-type": "application/json" } }
    );
  }

  const messages = (body.messages ?? []).slice(-12); // keep last 12 turns
  if (messages.length === 0) {
    return new Response(JSON.stringify({ error: "no messages" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const stream = await llm.chat.completions.create({
    model: CHAT_MODEL,
    stream: true,
    temperature: 0.6,
    max_tokens: 600,
    messages: [
      { role: "system", content: SYSTEM + langInstruction(body.lang) },
      ...messages,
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
