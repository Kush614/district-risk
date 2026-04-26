import { fetchRecentQuakes } from "@/lib/data/usgs";
import { fetchActiveAlerts } from "@/lib/data/nws";
import { fetchCodeViolations } from "@/lib/data/oakland";
import { fetchActiveWildfires } from "@/lib/data/calfire";
import type { LiveFeed } from "@/lib/data/types";

export const runtime = "nodejs";
export const revalidate = 60; // 60s ISR cache for the route

async function timed<T>(name: string, fn: () => Promise<T>) {
  const t0 = Date.now();
  try {
    const value = await fn();
    return { name, ok: true, value, took_ms: Date.now() - t0 };
  } catch (err) {
    return {
      name,
      ok: false,
      value: null,
      took_ms: Date.now() - t0,
      error: err instanceof Error ? err.message : "failed",
    };
  }
}

export async function GET() {
  const [quakes, alerts, cases, fires] = await Promise.all([
    timed("USGS earthquakes", fetchRecentQuakes),
    timed("NWS active alerts", fetchActiveAlerts),
    timed("Oakland Open Data", fetchCodeViolations),
    timed("CA wildfires (NIFC)", fetchActiveWildfires),
  ]);

  const payload: LiveFeed = {
    fetched_at: new Date().toISOString(),
    quakes: quakes.value ?? [],
    alerts: alerts.value ?? [],
    code_cases: cases.value ?? [],
    wildfires: fires.value ?? [],
    sources: [
      { name: "USGS earthquakes", ok: quakes.ok, count: quakes.value?.length ?? 0, took_ms: quakes.took_ms },
      { name: "NWS alerts (Alameda)", ok: alerts.ok, count: alerts.value?.length ?? 0, took_ms: alerts.took_ms },
      { name: "Oakland Open Data", ok: cases.ok, count: cases.value?.length ?? 0, took_ms: cases.took_ms },
      { name: "NIFC CA wildfires", ok: fires.ok, count: fires.value?.length ?? 0, took_ms: fires.took_ms },
    ],
  };

  return Response.json(payload, {
    headers: { "cache-control": "public, max-age=30, s-maxage=60" },
  });
}
