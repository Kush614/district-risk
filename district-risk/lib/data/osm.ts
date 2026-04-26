// OpenStreetMap Overpass API — pulls real Oakland businesses with names.
// No API key. Polite usage: cache aggressively, don't hammer.
// Bbox covers downtown Oakland: Telegraph corridor, Lake Merritt, Old Oakland, Uptown, KONO.

export type OsmBusiness = {
  id: string;
  name: string;
  industry: "Restaurant" | "Cafe" | "Bar" | "Bakery" | "Retail" | "Salon" | "Fitness" | "Other";
  lat: number;
  lon: number;
  street?: string;
  cuisine?: string;
  // Projected SVG coords (0-100) so the map can render directly
  x: number;
  y: number;
};

const BBOX = {
  s: 37.79, // south lat
  w: -122.30, // west lon
  n: 37.83, // north lat
  e: -122.24, // east lon
};

const OVERPASS_URL =
  process.env.OSM_OVERPASS_URL ?? "https://overpass-api.de/api/interpreter";

// Compact query: named amenity nodes (food + drink) + named shops in our bbox.
const QUERY = `
[out:json][timeout:25];
(
  node["amenity"~"^(restaurant|cafe|bar|bakery|fast_food|pub|nightclub|ice_cream)$"]["name"](${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e});
  node["shop"]["name"](${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e});
  node["leisure"~"^(fitness_centre|sports_centre|dance)$"]["name"](${BBOX.s},${BBOX.w},${BBOX.n},${BBOX.e});
);
out body 80;
`.trim();

type OsmNode = {
  id: number;
  lat: number;
  lon: number;
  tags?: {
    name?: string;
    amenity?: string;
    shop?: string;
    leisure?: string;
    cuisine?: string;
    "addr:street"?: string;
    "addr:housenumber"?: string;
  };
};

function classify(tags: OsmNode["tags"] = {}): OsmBusiness["industry"] {
  const a = tags.amenity ?? "";
  if (["restaurant", "fast_food", "pub"].includes(a)) return "Restaurant";
  if (a === "cafe" || a === "ice_cream") return "Cafe";
  if (a === "bar" || a === "nightclub") return "Bar";
  if (a === "bakery") return "Bakery";
  const l = tags.leisure ?? "";
  if (["fitness_centre", "sports_centre", "dance"].includes(l)) return "Fitness";
  const s = tags.shop ?? "";
  if (["hairdresser", "beauty"].includes(s)) return "Salon";
  if (s) return "Retail";
  return "Other";
}

function project(lat: number, lon: number): { x: number; y: number } {
  // SVG x: 0 (west) → 100 (east); SVG y: 0 (north/top) → 100 (south/bottom)
  const x = ((lon - BBOX.w) / (BBOX.e - BBOX.w)) * 100;
  const y = ((BBOX.n - lat) / (BBOX.n - BBOX.s)) * 100;
  // Clamp to 5-95 so dots aren't right on the edge
  return {
    x: Math.max(5, Math.min(95, Math.round(x * 10) / 10)),
    y: Math.max(5, Math.min(95, Math.round(y * 10) / 10)),
  };
}

export async function fetchOaklandBusinesses(): Promise<OsmBusiness[]> {
  const res = await fetch(OVERPASS_URL, {
    method: "POST",
    body: `data=${encodeURIComponent(QUERY)}`,
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "User-Agent": "district-risk-hackathon (contact@example.com)",
    },
    next: { revalidate: 3600 }, // OSM data changes slowly — cache 1h
  });
  if (!res.ok) throw new Error(`Overpass ${res.status}`);
  const data = (await res.json()) as { elements: OsmNode[] };
  const elements = data.elements ?? [];

  // Dedupe by name (some places have multiple POIs)
  const seen = new Set<string>();
  const out: OsmBusiness[] = [];
  for (const e of elements) {
    const name = e.tags?.name?.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const { x, y } = project(e.lat, e.lon);
    out.push({
      id: `osm-${e.id}`,
      name,
      industry: classify(e.tags),
      lat: e.lat,
      lon: e.lon,
      x,
      y,
      street: e.tags?.["addr:housenumber"]
        ? `${e.tags["addr:housenumber"]} ${e.tags["addr:street"] ?? ""}`.trim()
        : e.tags?.["addr:street"],
      cuisine: e.tags?.cuisine,
    });
  }

  return out;
}
