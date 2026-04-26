export type Quake = {
  id: string;
  magnitude: number;
  place: string;
  ts: number; // ms epoch
  lat: number;
  lon: number;
  depth_km: number;
  significance?: number;
  url: string;
};

export type WxAlert = {
  id: string;
  event: string;
  severity: "Minor" | "Moderate" | "Severe" | "Extreme" | "Unknown";
  headline: string;
  area: string;
  sent: string; // ISO
  expires: string | null;
  url: string;
};

export type CodeCase = {
  id: string;
  address: string;
  case_type: string;
  status: string;
  opened: string; // ISO
  description: string;
};

export type Wildfire = {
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

export type LiveFeed = {
  fetched_at: string;
  quakes: Quake[];
  alerts: WxAlert[];
  code_cases: CodeCase[];
  wildfires: Wildfire[];
  sources: { name: string; ok: boolean; count: number; took_ms: number }[];
};
