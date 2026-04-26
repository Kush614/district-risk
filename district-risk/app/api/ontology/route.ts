import { chatJSON, hasKey, TEXT_MODEL } from "@/lib/llm";

export const runtime = "nodejs";
export const maxDuration = 60;

type NodeType = "policy" | "property" | "owner" | "claim" | "neighborhood" | "weather" | "inspector";

type Node = {
  id: string;
  type: NodeType;
  label: string;
  x: number;
  y: number;
  size?: number;
  meta?: Record<string, unknown>;
};

type Edge = {
  source: string;
  target: string;
  type: "owns" | "located_in" | "filed" | "insured_at" | "inspected" | "affected_by" | "shares";
  weight?: number;
};

type Ontology = {
  nodes: Node[];
  edges: Edge[];
  insight: string;
  stats: {
    total_exposure: number;
    policies_count: number;
    avg_score: number;
    flagged_patterns: number;
  };
};

const SYSTEM = `You generate a force-directed graph for District Cover's commercial-insurance book in Oakland, CA. The graph is rendered as an SVG (100 × 100 coordinate space).

Generate **a well-connected ontology** with EXACTLY these counts:
- 5 neighborhoods (Temescal, Uptown, Old Oakland, Jack London Square, Lake Merritt) — type "neighborhood" — large, semi-transparent. Spread across the canvas.
- 14 properties (commercial buildings) — type "property" — clustered around their neighborhoods
- 14 policies (1 per property typically; a couple of properties have 2 policies) — type "policy" — placed near the property they cover
- 8 owners (some own multiple properties) — type "owner" — clustered to one side
- 4 claims (recent or open) — type "claim" — placed near the affected property
- 2 weather events (e.g., "Atmospheric river · Mar 14", "Heat wave · Aug 22") — type "weather"
- 2 inspectors (electrical/fire) — type "inspector" — these create cross-policy patterns

Edges:
- "located_in": every property → its neighborhood
- "insured_at": every policy → its property
- "owns": every property → its owner (an owner may have multiple "owns" edges in)
- "filed": each claim → its policy
- "affected_by": properties affected by a weather event → that weather event (be selective — 3-4 per event)
- "inspected": properties an inspector serviced → inspector node (2-4 each — this creates the "shared inspector" pattern)
- "shares": surface ONE cross-policy correlation as an edge between two policies (e.g., two policies in the same neighborhood with claims by same inspector)

Place coordinates (x,y) so the graph reads cleanly:
- Neighborhoods spread across the canvas as anchors (e.g., (20,20), (75,25), (50,50), (25,75), (80,75))
- Properties within ~10 units of their neighborhood
- Policies within ~5 units of their property
- Owners on the right edge (x > 85), spread vertically
- Claims red-dot near the policy
- Weather events at the top (y < 15)
- Inspectors floating between clusters

Mix industries (cafe, bagel, dim sum, salon, fitness, retail, bar, bakery). Use plausible Oakland street intersections. Make at least one cross-cluster connection (a single inspector covering policies in 2 different neighborhoods) — that's the killer "ontology insight" the system surfaces.

Return JSON:
{
  "nodes": [
    {
      "id": "<unique short string>",
      "type": "<policy|property|owner|claim|neighborhood|weather|inspector>",
      "label": "<short display name>",
      "x": <int 5-95>,
      "y": <int 5-95>,
      "size": <int 1-5>,
      "meta": { ...type-specific keys: premium, score, industry, address, severity, etc. }
    },
    ...
  ],
  "edges": [
    { "source": "<node_id>", "target": "<node_id>", "type": "<edge_type>", "weight": <0.3-1> },
    ...
  ],
  "insight": "<one paragraph (2-3 sentences) calling out the most interesting pattern in the ontology — the kind of cross-cluster correlation only a graph could surface. Be specific: name the inspector, the neighborhoods, the dollar exposure>",
  "stats": {
    "total_exposure": <int sum of policy premiums>,
    "policies_count": 14,
    "avg_score": <int>,
    "flagged_patterns": <int — how many cross-policy patterns the AI surfaced>
  }
}

CRITICAL: every edge.source and edge.target MUST reference a node.id that exists. Do not invent IDs.`;

export async function POST() {
  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local to load the risk ontology." },
      { status: 503 }
    );
  }

  try {
    const data = await chatJSON<Ontology>({
      system: SYSTEM,
      user: "Generate the current risk ontology for District Cover's Oakland book.",
      maxTokens: 8000,
    });

    // Sanity-strip orphan edges (LLMs sometimes hallucinate IDs)
    const ids = new Set(data.nodes.map((n) => n.id));
    const cleanEdges = data.edges.filter((e) => ids.has(e.source) && ids.has(e.target));

    return Response.json({
      ...data,
      edges: cleanEdges,
      model: TEXT_MODEL,
    });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "llm call failed" },
      { status: 502 }
    );
  }
}
