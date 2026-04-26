import type { Quake } from "./types";

// USGS earthquake feed — last 24h, magnitude 2.5+, GeoJSON.
// Public, no API key. https://earthquake.usgs.gov/earthquakes/feed/v1.0/
const USGS_URL = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson";

// California bbox (loose). lon: -124.5 → -114; lat: 32.5 → 42
const CA_BBOX = { minLon: -124.5, maxLon: -114, minLat: 32.5, maxLat: 42 };

type GeoJsonFeature = {
  id: string;
  properties: {
    mag: number;
    place: string;
    time: number;
    sig?: number;
    url: string;
  };
  geometry: { coordinates: [number, number, number] };
};

export async function fetchRecentQuakes(): Promise<Quake[]> {
  const res = await fetch(USGS_URL, {
    next: { revalidate: 60 },
    headers: { "User-Agent": "district-risk-hackathon" },
  });
  if (!res.ok) throw new Error(`USGS ${res.status}`);
  const data = (await res.json()) as { features: GeoJsonFeature[] };
  return (data.features ?? [])
    .filter((f) => {
      const [lon, lat] = f.geometry.coordinates;
      return (
        lon >= CA_BBOX.minLon &&
        lon <= CA_BBOX.maxLon &&
        lat >= CA_BBOX.minLat &&
        lat <= CA_BBOX.maxLat
      );
    })
    .slice(0, 12)
    .map((f) => ({
      id: f.id,
      magnitude: f.properties.mag,
      place: f.properties.place,
      ts: f.properties.time,
      lat: f.geometry.coordinates[1],
      lon: f.geometry.coordinates[0],
      depth_km: f.geometry.coordinates[2],
      significance: f.properties.sig,
      url: f.properties.url,
    }))
    .sort((a, b) => b.ts - a.ts);
}
