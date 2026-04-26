import { chatJSON, hasKey, TEXT_MODEL } from "@/lib/llm";
import { langInstruction, type Lang } from "@/lib/i18n";

export const runtime = "nodejs";

type SimulationStep = {
  hour_offset: string;
  title: string;
  detail: string;
  category: "incident" | "response" | "claim" | "payout";
};

type CoverageItem = {
  name: string;
  in_policy: boolean;
  estimated_loss: number;
  paid: number;
  gap: number;
};

type Simulation = {
  peril: string;
  scenario_title: string;
  narrative: string;
  total_estimated_loss: number;
  total_paid: number;
  total_gap: number;
  timeline: SimulationStep[];
  coverage_breakdown: CoverageItem[];
  recommendation: { action: string; rider: string; cost_per_month: number; closes_gap: number };
};

const SYSTEM = `You are an insurance claims-and-coverage AI for District Cover. The user picks a peril; you simulate a realistic incident at a small Oakland storefront (Class A retail, ~1,500 sqft, ~$680k annual revenue, 7 FT + 4 PT staff), then walk through what's covered by their existing GL+property policy and what's not.

Be specific and realistic. Use real timeline beats (incident time → first response → claim filed → adjuster on site → payout). Use real dollar amounts that match the peril's typical claim severity in NorCal.

Coverage breakdown: list 5-7 distinct loss components (e.g., damaged equipment, lost income, liability award, smoke remediation, relocation, etc.). Mark which are in-policy vs gap. Sum should match total loss.

Recommendation: name a specific rider that closes the largest gap, with realistic monthly cost.

JSON shape:
{
  "peril": "<echo of input>",
  "scenario_title": "<short>",
  "narrative": "<2-3 sentence story of what happens>",
  "total_estimated_loss": <int USD>,
  "total_paid": <int USD>,
  "total_gap": <int USD = loss - paid>,
  "timeline": [
    { "hour_offset": "<T+0 | T+30m | Day 2 | Week 2>", "title": "<short>", "detail": "<one sentence>", "category": "<incident|response|claim|payout>" },
    ... 5-7 entries
  ],
  "coverage_breakdown": [
    { "name": "<line item>", "in_policy": <bool>, "estimated_loss": <int>, "paid": <int>, "gap": <int> },
    ... 5-7 items
  ],
  "recommendation": {
    "action": "<one sentence>",
    "rider": "<name of rider, e.g. Cyber Liability Endorsement>",
    "cost_per_month": <int>,
    "closes_gap": <int USD it would have covered>
  }
}`;

export async function POST(req: Request) {
  let body: { peril?: string; business?: string; lang?: Lang };
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const peril = body.peril ?? "Kitchen fire";
  const business = body.business ?? "Oakland Bagels (2348 Telegraph Ave)";

  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local to run simulations." },
      { status: 503 }
    );
  }

  try {
    const sim = await chatJSON<Simulation>({
      system: SYSTEM + langInstruction(body.lang),
      user: `Simulate this peril:
Peril: ${peril}
Business: ${business}
Existing policy: $1M / $2M GL · $250K BPP · 12 mo BI ($180K limit) · NO cyber, NO EPLI, NO equipment-breakdown rider

Walk through what happens. Be specific.`,
      maxTokens: 2500,
    });
    return Response.json({ ...sim, model: TEXT_MODEL });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "llm call failed" },
      { status: 502 }
    );
  }
}
