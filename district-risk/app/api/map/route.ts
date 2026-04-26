import { chatJSON, hasKey, TEXT_MODEL } from "@/lib/llm";
import { fetchOaklandBusinesses, type OsmBusiness } from "@/lib/data/osm";

export const runtime = "nodejs";
export const maxDuration = 60;

type Marker = {
  id: string;
  business: string;
  industry: "Restaurant" | "Cafe" | "Retail" | "Salon" | "Fitness" | "Bar" | "Bakery" | "Other";
  neighborhood: string;
  street_intersection: string;
  x: number;
  y: number;
  score: number;
  premium: number;
  policy_status: "bound" | "renewing" | "lapsed" | "quoted";
  recent_event?: string;
};

type MapData = {
  markers: Marker[];
  heat_zones: { x: number; y: number; r: number; risk: number }[];
  insight: string;
  source: "osm-real" | "llm-generated";
};

const SYSTEM_OSM = `You are an MGA's risk-enrichment AI. You are given a list of REAL Oakland businesses pulled from OpenStreetMap with their actual names, industries, and projected SVG map coordinates. Your job is to enrich each one with realistic underwriting data — readiness score, annual premium, policy status, and (sometimes) a recent event.

Do NOT change names, industries, or coordinates. Do NOT add or remove businesses. Output one enriched marker for each input business, in the same order.

Plausibility rules:
- Scores: spread realistically — most 60-80, a few <55, a few >85. Restaurants and bars trend lower than retail.
- Premium: scale with industry and score (Restaurant: $3k-$8k, Cafe/Bakery: $2k-$5k, Bar: $4k-$9k, Retail: $1.5k-$5k, Salon: $2k-$4k, Fitness: $3k-$6k).
- Policy status mix: ~70% bound, ~15% renewing, ~10% quoted, ~5% lapsed.
- Add a "recent_event" string only for ~25% of businesses (loss runs, score-decay alert, mitigation completed, COI expiring, etc.). Leave it omitted for the rest.
- Neighborhood: infer from coordinates (lower-left = Old Oakland/Chinatown, upper-left = Temescal, upper-middle = Uptown, right side = Lake Merritt, lower-right = Jack London Sq, below center = Downtown).

Also produce 3-4 heat_zones (x, y, r, risk 1-10) clustered around areas with multiple at-risk businesses you've created. And one insight sentence calling out a real cross-business pattern you've noticed.

Return JSON:
{
  "markers": [<one per input business, with fields: id, business, industry, neighborhood, street_intersection, x, y, score, premium, policy_status, recent_event?>],
  "heat_zones": [{ "x": <int>, "y": <int>, "r": <int 8-25>, "risk": <int 1-10> }, ...],
  "insight": "<one sentence>"
}`;

const SYSTEM_FALLBACK = `Same as OSM mode but generate 28 plausible Oakland businesses from scratch. Mix industries realistically.`;

async function enrichWithLLM(businesses: OsmBusiness[]): Promise<MapData> {
  const sample = businesses.slice(0, 30);
  const userPayload = sample
    .map(
      (b) =>
        `${b.id} · ${b.name} · ${b.industry} · x=${b.x} y=${b.y}${
          b.street ? ` · ${b.street}` : ""
        }${b.cuisine ? ` · ${b.cuisine}` : ""}`
    )
    .join("\n");

  const result = await chatJSON<Omit<MapData, "source">>({
    system: SYSTEM_OSM,
    user: `Enrich these ${sample.length} REAL Oakland businesses with underwriting data:\n\n${userPayload}\n\nOutput one marker per input, preserving id/name/industry/x/y exactly.`,
    maxTokens: 6000,
  });

  // Cross-stitch: ensure x/y/name come from the real data even if LLM hallucinated
  const enriched = result.markers.map((m) => {
    const real = sample.find((b) => b.id === m.id);
    if (!real) return m;
    return { ...m, business: real.name, x: real.x, y: real.y, industry: real.industry as Marker["industry"] };
  });

  return {
    markers: enriched,
    heat_zones: result.heat_zones ?? [],
    insight: result.insight ?? "",
    source: "osm-real",
  };
}

async function generateFromScratch(): Promise<MapData> {
  const result = await chatJSON<Omit<MapData, "source">>({
    system: SYSTEM_FALLBACK,
    user: "Generate 28 plausible Oakland businesses with markers + heat zones + insight.",
    maxTokens: 6000,
  });
  return { ...result, source: "llm-generated" };
}

export async function POST() {
  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local to load risk map." },
      { status: 503 }
    );
  }

  try {
    let result: MapData;
    try {
      const businesses = await fetchOaklandBusinesses();
      if (businesses.length >= 10) {
        result = await enrichWithLLM(businesses);
      } else {
        result = await generateFromScratch();
      }
    } catch {
      // OSM unavailable → fall back gracefully
      result = await generateFromScratch();
    }

    return Response.json({ ...result, model: TEXT_MODEL });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "llm call failed" },
      { status: 502 }
    );
  }
}
