import { chatJSON, hasKey, TEXT_MODEL } from "@/lib/llm";

export const runtime = "nodejs";

type Risk = {
  business: string;
  industry: string;
  neighborhood: string;
  score: number;
  premium: number;
  loss_runs: number;
  trend: "up" | "down" | "flat";
  flag: string;
};

type Binding = {
  business: string;
  industry: string;
  premium: number;
  score: number;
  ts: string;
};

type Portfolio = {
  gwp_ytd: number;
  policies_in_force: number;
  loss_ratio_pct: number;
  avg_readiness: number;
  bind_rate_pct: number;
  premium_trend: { month: string; gwp: number; loss_ratio: number }[];
  industry_mix: { industry: string; pct: number; policies: number }[];
  neighborhoods: { name: string; policies: number; avg_score: number }[];
  top_risks: Risk[];
  recent_bindings: Binding[];
  alerts: { severity: "info" | "warn" | "critical"; title: string; detail: string }[];
};

const SYSTEM = `You generate a realistic snapshot of a small-to-mid-sized commercial-insurance MGA's book of business. You are District Cover, an MGA writing GL + property bundles for SMBs in Northern California — primarily Oakland, San Francisco, and San Jose. Book size ~250 policies, $3M-$4M GWP, 3 years in operation.

Make all numbers internally consistent (loss ratio + GWP + claim severity match; bind rate stable; mix matches NorCal urban retail/F&B reality). Use real Oakland neighborhoods (Temescal, Jack London Square, Old Oakland, Lake Merritt, Rockridge, Fruitvale, Uptown). Use plausible business names (mix of cuisines, retail types).

JSON shape:
{
  "gwp_ytd": <integer USD, ~3M>,
  "policies_in_force": <integer ~250>,
  "loss_ratio_pct": <number 30-55>,
  "avg_readiness": <integer 60-80>,
  "bind_rate_pct": <number 50-80>,
  "premium_trend": [
    { "month": "Nov", "gwp": <int>, "loss_ratio": <num> },
    ... 12 months ending this month
  ],
  "industry_mix": [
    { "industry": "Restaurant", "pct": <num>, "policies": <int> },
    ... 5-6 entries summing to ~100
  ],
  "neighborhoods": [
    { "name": "Temescal", "policies": <int>, "avg_score": <int> },
    ... 6-7 entries
  ],
  "top_risks": [
    {
      "business": "<plausible name>",
      "industry": "<short>",
      "neighborhood": "<oakland neighborhood>",
      "score": <integer 40-65>,
      "premium": <integer USD/yr>,
      "loss_runs": <int 0-3>,
      "trend": "<up|down|flat>",
      "flag": "<short red-flag phrase>"
    },
    ... 8 entries
  ],
  "recent_bindings": [
    {
      "business": "<name>",
      "industry": "<short>",
      "premium": <integer>,
      "score": <integer 65-90>,
      "ts": "<relative time, e.g. '2m ago'>"
    },
    ... 6 entries
  ],
  "alerts": [
    {
      "severity": "<info|warn|critical>",
      "title": "<short>",
      "detail": "<one sentence>"
    },
    ... 3-4 entries
  ]
}`;

export async function POST() {
  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local to load portfolio data." },
      { status: 503 }
    );
  }

  try {
    const data = await chatJSON<Portfolio>({
      system: SYSTEM,
      user: "Generate a realistic snapshot of District Cover's book today.",
      maxTokens: 6000,
    });
    return Response.json({ ...data, model: TEXT_MODEL });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "llm call failed" },
      { status: 502 }
    );
  }
}
