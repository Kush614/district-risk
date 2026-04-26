import type { WxAlert } from "./types";

// NWS API — active alerts. No API key. Requires User-Agent. https://www.weather.gov/documentation/services-web-api
// Point query for downtown Oakland (37.8044, -122.2712) — covers Alameda County
const NWS_URL =
  "https://api.weather.gov/alerts/active?point=37.8044,-122.2712";

type NWSFeature = {
  id: string;
  properties: {
    event: string;
    severity?: string;
    headline?: string;
    areaDesc: string;
    sent: string;
    expires?: string | null;
    "@id"?: string;
  };
};

export async function fetchActiveAlerts(): Promise<WxAlert[]> {
  const res = await fetch(NWS_URL, {
    next: { revalidate: 60 },
    headers: {
      "User-Agent": "district-risk-hackathon (contact@example.com)",
      Accept: "application/geo+json",
    },
  });
  if (!res.ok) throw new Error(`NWS ${res.status}`);
  const data = (await res.json()) as { features: NWSFeature[] };
  return (data.features ?? []).slice(0, 12).map((f) => ({
    id: f.id,
    event: f.properties.event,
    severity: (f.properties.severity as WxAlert["severity"]) ?? "Unknown",
    headline: f.properties.headline ?? f.properties.event,
    area: f.properties.areaDesc,
    sent: f.properties.sent,
    expires: f.properties.expires ?? null,
    url: f.properties["@id"] ?? "",
  }));
}
