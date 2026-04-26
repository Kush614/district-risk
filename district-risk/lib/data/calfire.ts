// NIFC WFIGS — current wildfire incidents nationwide. We filter to California.
// Public ArcGIS Feature Service. No API key.
// Docs: https://data-nifc.opendata.arcgis.com/datasets/wfigs-current-incidents

export type WildfireIncident = {
  id: string;
  name: string;
  county: string;
  acres: number;
  contained_pct: number | null;
  discovered: string; // ISO
  cause: string;
  lat: number;
  lon: number;
};

const URL =
  "https://services3.arcgis.com/T4QMspbfLg3qTGWY/ArcGIS/rest/services/WFIGS_Incident_Locations_Current/FeatureServer/0/query?" +
  new URLSearchParams({
    where: "POOState = 'US-CA'",
    outFields:
      "IncidentName,POOCounty,IncidentSize,PercentContained,FireDiscoveryDateTime,FireCause",
    returnGeometry: "true",
    outSR: "4326",
    f: "json",
    resultRecordCount: "20",
    orderByFields: "FireDiscoveryDateTime DESC",
  }).toString();

type ArcGisFeature = {
  attributes: {
    IncidentName?: string;
    POOCounty?: string;
    IncidentSize?: number;
    PercentContained?: number | null;
    FireDiscoveryDateTime?: number; // ms epoch
    FireCause?: string;
    OBJECTID: number;
  };
  geometry?: { x: number; y: number };
};

export async function fetchActiveWildfires(): Promise<WildfireIncident[]> {
  const res = await fetch(URL, {
    next: { revalidate: 300 }, // 5-min cache
    headers: { "User-Agent": "district-risk-hackathon" },
  });
  if (!res.ok) throw new Error(`CalFire ${res.status}`);
  const data = (await res.json()) as { features?: ArcGisFeature[] };
  return (data.features ?? [])
    .filter((f) => f.attributes.IncidentName && f.geometry)
    .map((f, i) => ({
      id: f.attributes.OBJECTID ? `wf-${f.attributes.OBJECTID}` : `wf-${i}-${f.attributes.IncidentName}`,
      name: f.attributes.IncidentName ?? "Unnamed",
      county: f.attributes.POOCounty ?? "—",
      acres: f.attributes.IncidentSize ?? 0,
      contained_pct: f.attributes.PercentContained ?? null,
      discovered: f.attributes.FireDiscoveryDateTime
        ? new Date(f.attributes.FireDiscoveryDateTime).toISOString()
        : new Date().toISOString(),
      cause: f.attributes.FireCause ?? "Unknown",
      lat: f.geometry?.y ?? 0,
      lon: f.geometry?.x ?? 0,
    }));
}
