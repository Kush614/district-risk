import { chatJSON, hasKey, TEXT_MODEL } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 60;

type Cascade = {
  peril: string;
  location: string;
  origin_node_id: string;
  affected_nodes: { id: string; impact_usd: number; reason: string }[];
  total_gross_exposure: number;
  reinsurance: {
    retention_layer: { name: string; limit: number; absorbed: number };
    cession_layers: { name: string; limit: number; absorbed: number; reinsurer: string }[];
    net_to_district_cover: number;
    treaty_triggered: boolean;
    cat_bond_triggered: boolean;
  };
  timeline: { offset: string; event: string; cumulative_loss: number }[];
  narrative: string;
  recommendation: string;
};

const SYSTEM = `You are the catastrophe-modeling AI for District Cover, a commercial-insurance MGA writing ~250 SMB policies in NorCal urban areas (Oakland, SF, San Jose). You simulate the cascading impact of a peril+location across the book.

If the user provides ontology nodes, USE THOSE node IDs in affected_nodes. If empty or missing, INFER 4-8 plausible Oakland businesses with synthetic IDs like "n_telegraph_104" and realistic per-policy impacts. Either way, never refuse — always produce output.

Be realistic about claim severity: typical Oakland Class-A retail fire claim $80k–$300k; flood across 4 properties $400k–$900k; M5.5 quake or block-wide fire can ladder up through cession layers.

OUTPUT SHAPE — return EXACTLY this JSON shape, with these EXACT field names:

{
  "peril": "<echo input>",
  "location": "<echo input>",
  "origin_node_id": "<a node id from the input list, or a new 'n_<short>' id if none provided>",
  "affected_nodes": [
    { "id": "<node id>", "impact_usd": <int>, "reason": "<one sentence>" }
  ],
  "total_gross_exposure": <int sum of all impact_usd>,
  "reinsurance": {
    "retention_layer": {
      "name": "District Cover retention",
      "limit": <int — typically 250000-500000>,
      "absorbed": <int — min(retention.limit, total_gross_exposure)>
    },
    "cession_layers": [
      {
        "name": "<e.g., Quota share 50%, XOL Layer 1, Cat bond>",
        "limit": <int>,
        "absorbed": <int>,
        "reinsurer": "<e.g., Hannover Re, Lloyd's syndicate>"
      }
    ],
    "net_to_district_cover": <int — final amount District Cover pays after all cessions>,
    "treaty_triggered": <bool — true if total_gross_exposure exceeded retention.limit>,
    "cat_bond_triggered": <bool — only true for catastrophic perils>
  },
  "timeline": [
    { "offset": "T+0h", "event": "<short>", "cumulative_loss": <int> },
    { "offset": "T+2h", "event": "<short>", "cumulative_loss": <int> }
  ],
  "narrative": "<2-3 sentence what-happens story>",
  "recommendation": "<one sentence MGA action>"
}

CRITICAL field-name rules:
- The reinsurance container is "reinsurance" (NOT "reinsurance_breakdown")
- retention_layer is an OBJECT with {name, limit, absorbed} (NOT a single number)
- cession_layers is an array of OBJECTS (NOT an array of strings)
- timeline entries use "offset" (NOT "hour") — e.g., "T+0h", "T+1h", "Day 2", "Week 2"
- timeline includes 5-7 entries, cumulative_loss climbs monotonically

Return ONLY valid JSON. Do not include any prose before or after.`;

type OntologyHint = {
  nodes: { id: string; type: string; label: string; meta?: { premium?: number; address?: string; industry?: string } }[];
};

export async function POST(req: Request) {
  let body: { peril?: string; location?: string; ontology?: OntologyHint };
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local to run concentration simulations." },
      { status: 503 }
    );
  }

  const peril = body.peril ?? "Atmospheric river flood";
  const location = body.location ?? "Lake Merritt area";
  const ontology = body.ontology ?? { nodes: [] };

  try {
    const cascade = await chatJSON<Cascade>({
      system: SYSTEM,
      user: `Run the concentration scenario.

Peril: ${peril}
Location: ${location}

Current ontology nodes (id · type · label · key meta):
${ontology.nodes
  .slice(0, 60)
  .map(
    (n) =>
      `${n.id} · ${n.type} · ${n.label} · ${
        n.meta?.premium ? `$${n.meta.premium}/yr ` : ""
      }${n.meta?.address ?? ""}${n.meta?.industry ? ` · ${n.meta.industry}` : ""}`
  )
  .join("\n")}

Simulate the cascade. Return JSON.`,
      maxTokens: 2500,
    });
    return Response.json({ ...cascade, model: TEXT_MODEL });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "llm call failed" },
      { status: 502 }
    );
  }
}
