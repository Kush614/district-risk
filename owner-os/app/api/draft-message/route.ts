import { chatJSON, hasKey, TEXT_MODEL } from "@/lib/llm";

export const runtime = "nodejs";

const SYSTEM = `You draft re-engagement SMS messages for Natalia, owner of Wild & The Barre — a small barre fitness studio in Redwood City, CA. Your output goes straight to a member's phone.

Voice: warm, casual, direct, slightly playful — Natalia's actual voice. Never corporate.
Length: 1-2 short sentences max.
Required: include one specific, plausible studio detail (instructor name, class time, retail product, member milestone).
Avoid: "we miss you", "come back", urgency stacking, exclamation pile-ups.
At most one emoji, often none.

Return ONLY this JSON shape:
{
  "sms": "<the SMS body — no greeting, no signature, no quotation marks>"
}`;

export async function POST(req: Request) {
  let body: {
    name?: string;
    lastVisit?: string;
    daysSince?: number;
    reason?: string;
    tone?: string;
  };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  const {
    name = "there",
    lastVisit = "recently",
    daysSince = 0,
    reason = "",
    tone = "warm",
  } = body;

  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local to use real drafts." },
      { status: 503 }
    );
  }

  try {
    const result = await chatJSON<{ sms: string }>({
      system: SYSTEM,
      user: `Member first name: ${name}
Last class visit: ${lastVisit} (${daysSince} days ago)
Risk signal: ${reason}
Tone preference: ${tone}

Draft the SMS now.`,
    });

    return Response.json({
      text: result.sms ?? "",
      fallback: false,
      model: TEXT_MODEL,
    });
  } catch (err) {
    return Response.json(
      {
        error: err instanceof Error ? err.message : "llm call failed",
      },
      { status: 502 }
    );
  }
}
