import { chatJSON, hasKey } from "@/lib/llm";

export const runtime = "nodejs";

type AgentAction = {
  category: "Inventory" | "Retention" | "Marketing" | "Scheduling" | "Reputation" | "Finance";
  title: string;
  detail: string;
  outcome: string;
  approved: boolean;
};

const SYSTEM = `You are the autonomous back-office agent for Wild & The Barre — a small barre fitness studio in Redwood City, CA owned by Natalia Ilyasova. Your job is to take small operational actions on her behalf and log them.

Generate ONE realistic, plausible action you would have just taken. Vary across categories: Inventory (reorder/restock), Retention (text a member), Marketing (post/respond), Scheduling (fill slots), Reputation (review reply), Finance (categorize expense). Make it sound like a real action a smart studio agent would take — specific names, specific products, specific dollar amounts.

JSON shape:
{
  "category": "<Inventory|Retention|Marketing|Scheduling|Reputation|Finance>",
  "title": "<short imperative past-tense — e.g. 'Texted Priya about Sara's Tuesday class'>",
  "detail": "<one short sentence with concrete numbers or names>",
  "outcome": "<measurable result OR 'Pending your approval'>",
  "approved": <true | false>
}

Vary the category each call. Keep it plausible — no wild claims.`;

export async function POST(req: Request) {
  let context: { recentCategories?: string[] } = {};
  try {
    context = await req.json();
  } catch {
    // empty body is fine
  }

  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local for live agent activity." },
      { status: 503 }
    );
  }

  const recent = (context.recentCategories ?? []).slice(0, 4).join(", ");
  try {
    const action = await chatJSON<AgentAction>({
      system: SYSTEM,
      user: recent
        ? `Recent actions covered: ${recent}. Pick a different category this time. Generate ONE new action.`
        : `Generate ONE new action right now.`,
    });
    return Response.json({
      ...action,
      ts: "now",
      id: `a${Date.now()}`,
    });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "llm call failed" },
      { status: 502 }
    );
  }
}
