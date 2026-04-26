import { chatJSON, hasKey, TEXT_MODEL } from "@/lib/llm";
import { langInstruction, type Lang } from "@/lib/i18n";

export const runtime = "nodejs";

type Step = {
  id: string;
  title: string;
  detail: string;
  saving: number;
  effort: "low" | "med" | "high";
  category: "Property" | "Operations" | "Documentation";
};

type PlanResponse = {
  steps: Step[];
  total_potential_savings: number;
  recommendation: string;
};

const SYSTEM = `You generate prioritized action plans for urban small businesses to lower their commercial insurance premium with District Cover (an MGA in Northern California).

Each action must be:
- Concrete (a specific thing the owner can do this week or this month)
- Tied to a real underwriting factor (sprinkler cert, ADA compliance, signage, security, documentation, etc.)
- Sized realistically (a typical Oakland retail SMB has ~$5,000/yr in GL+property premium; individual savings range $40 to $500/yr)
- Categorized as Property, Operations, or Documentation

Generate 5-7 actions. Mix categories. Order by priority (highest savings/effort ratio first).

JSON shape:
{
  "steps": [
    {
      "id": "s1",
      "title": "<imperative verb phrase>",
      "detail": "<why it matters + how to do it, in one sentence>",
      "saving": <integer USD/yr>,
      "effort": "<low | med | high>",
      "category": "<Property | Operations | Documentation>"
    },
    ...
  ],
  "total_potential_savings": <sum of savings>,
  "recommendation": "<which step to start with and why, one sentence>"
}`;

export async function POST(req: Request) {
  let body: {
    business_name?: string;
    business_type?: string;
    address?: string;
    current_score?: number;
    flagged_factors?: string[];
    lang?: Lang;
  };
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local to generate action plans." },
      { status: 503 }
    );
  }

  const {
    business_name = "Oakland Bagels",
    business_type = "Class A retail · bagel shop · 1,420 sqft",
    address = "2348 Telegraph Ave, Oakland CA 94612",
    current_score = 78,
    flagged_factors = [],
    lang,
  } = body;

  try {
    const plan = await chatJSON<PlanResponse>({
      system: SYSTEM + langInstruction(lang),
      user: `Generate an action plan for this business:
Name: ${business_name}
Type: ${business_type}
Address: ${address}
Current Insurance Readiness Score: ${current_score}/100
Already-flagged risk factors: ${flagged_factors.length ? flagged_factors.join(", ") : "(none provided — infer common ones for this kind of business)"}

Be specific about Oakland fire code, ADA exposures, and what a typical NorCal commercial underwriter looks for.`,
    });
    return Response.json({ ...plan, model: TEXT_MODEL });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "llm call failed" },
      { status: 502 }
    );
  }
}
