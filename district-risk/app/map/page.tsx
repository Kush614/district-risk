"use client";
import { Shell } from "@/components/shell";
import { fetchWithCache } from "@/lib/cache";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map as MapIcon,
  RefreshCcw,
  Loader2,
  AlertCircle,
  Sparkles,
  X,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

type Marker = {
  id: string;
  business: string;
  industry: string;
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
  source?: "osm-real" | "llm-generated";
  model?: string;
};

const STREETS_H = ["West Grand", "20th", "19th", "17th", "14th", "12th", "10th", "8th", "5th", "Embarcadero"];
const STREETS_V = ["MLK Jr Way", "Telegraph", "Broadway", "Franklin", "Webster", "Harrison", "Oak", "Madison"];

const FILTERS = ["All", "Bound", "Renewing", "Lapsed", "High risk", "Preferred"] as const;
type Filter = (typeof FILTERS)[number];

export default function MapPage() {
  const [data, setData] = useState<MapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Marker | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [hoverId, setHoverId] = useState<string | null>(null);

  const load = async (forceFresh = false) => {
    setLoading(true);
    setError(null);
    setSelected(null);
    try {
      const { value } = await fetchWithCache<MapData & { error?: string }>(
        "map",
        async () => {
          const res = await fetch("/api/map", { method: "POST" });
          if (!res.ok) {
            const e = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(e.error ?? `error ${res.status}`);
          }
          return res.json();
        },
        { forceFresh }
      );
      if (value.error) throw new Error(value.error);
      setData(value as MapData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    switch (filter) {
      case "Bound":
        return data.markers.filter((m) => m.policy_status === "bound");
      case "Renewing":
        return data.markers.filter((m) => m.policy_status === "renewing");
      case "Lapsed":
        return data.markers.filter((m) => m.policy_status === "lapsed");
      case "High risk":
        return data.markers.filter((m) => m.score < 60);
      case "Preferred":
        return data.markers.filter((m) => m.score >= 75);
      default:
        return data.markers;
    }
  }, [data, filter]);

  const dotColor = (score: number) =>
    score >= 75 ? "#34d399" : score >= 60 ? "#fbbf24" : "#fb7185";

  const ringColor = (status: Marker["policy_status"]) =>
    status === "bound"
      ? "rgba(52,211,153,0.45)"
      : status === "renewing"
      ? "rgba(34,211,238,0.45)"
      : status === "quoted"
      ? "rgba(167,139,250,0.45)"
      : "rgba(251,113,133,0.45)";

  return (
    <Shell>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
            <MapIcon className="h-3.5 w-3.5" />
            Oakland · Risk Map
            {data?.source === "osm-real" && (
              <span className="ml-1 rounded-full border border-emerald-400/40 bg-emerald-500/[0.08] px-2 py-0.5 text-[10px] tracking-normal normal-case text-emerald-200">
                real businesses · OpenStreetMap
              </span>
            )}
            {data?.source === "llm-generated" && (
              <span className="ml-1 rounded-full border border-amber-400/40 bg-amber-500/[0.08] px-2 py-0.5 text-[10px] tracking-normal normal-case text-amber-200">
                synthesized · LLM
              </span>
            )}
            {data?.model && (
              <span className="ml-1 rounded-full border border-cyan-400/30 bg-cyan-400/[0.06] px-2 py-0.5 text-[10px] tracking-normal normal-case text-cyan-200">
                enriched · {data.model}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Every policy. <span className="gradient-text">On a map.</span>
          </h1>
          <p className="mt-2 text-white/60">
            Click any marker for the underwriting packet. Heat zones show risk-clustered blocks.
          </p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={loading}
          className="flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/[0.06] px-4 py-2 text-sm text-cyan-200 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
          Regenerate map
        </button>
      </div>

      {/* Filter chips */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-xs transition ${
              filter === f
                ? "bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-400/40"
                : "border border-white/10 text-white/60 hover:bg-white/[0.04]"
            }`}
          >
            {f}
          </button>
        ))}
        {data && (
          <span className="ml-auto text-xs text-white/40">
            {filtered.length} of {data.markers.length} shown
          </span>
        )}
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-4 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Map canvas */}
        <div className="glass relative overflow-hidden rounded-2xl p-4 lg:col-span-2">
          {loading && !data ? (
            <div className="flex h-[560px] flex-col items-center justify-center gap-3 text-white/50">
              <Loader2 className="h-7 w-7 animate-spin text-cyan-300" />
              Generating Oakland risk map…
            </div>
          ) : (
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl border border-white/5 bg-[#02060e]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                {/* dotted backdrop */}
                <defs>
                  <pattern id="dots" x="0" y="0" width="3" height="3" patternUnits="userSpaceOnUse">
                    <circle cx="0.5" cy="0.5" r="0.25" fill="rgba(255,255,255,0.06)" />
                  </pattern>
                  <radialGradient id="lake">
                    <stop offset="0%" stopColor="rgba(34,211,238,0.18)" />
                    <stop offset="100%" stopColor="rgba(34,211,238,0)" />
                  </radialGradient>
                </defs>
                <rect width="100" height="100" fill="url(#dots)" />

                {/* lake merritt blob */}
                <ellipse cx="84" cy="28" rx="14" ry="10" fill="url(#lake)" />
                <text x="84" y="29" fontSize="2.5" fill="rgba(34,211,238,0.65)" textAnchor="middle">
                  Lake Merritt
                </text>

                {/* horizontal streets */}
                {STREETS_H.map((name, i) => {
                  const y = 5 + i * 9.5;
                  return (
                    <g key={name}>
                      <line x1="2" y1={y} x2="98" y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="0.15" />
                      <text x="3" y={y - 0.5} fontSize="1.4" fill="rgba(255,255,255,0.25)">
                        {name}
                      </text>
                    </g>
                  );
                })}

                {/* vertical streets */}
                {STREETS_V.map((name, i) => {
                  const x = 8 + i * 11;
                  return (
                    <g key={name}>
                      <line x1={x} y1="2" x2={x} y2="98" stroke="rgba(255,255,255,0.08)" strokeWidth="0.15" />
                      <text x={x + 0.4} y="98" fontSize="1.3" fill="rgba(255,255,255,0.25)">
                        {name}
                      </text>
                    </g>
                  );
                })}

                {/* heat zones */}
                {data?.heat_zones.map((z, i) => (
                  <circle
                    key={i}
                    cx={z.x}
                    cy={z.y}
                    r={z.r}
                    fill="rgba(251,113,133,0.12)"
                    stroke="rgba(251,113,133,0.2)"
                    strokeDasharray="0.6 0.4"
                    strokeWidth="0.18"
                  />
                ))}

                {/* markers */}
                {filtered.map((m) => {
                  const isHover = hoverId === m.id;
                  const isSel = selected?.id === m.id;
                  return (
                    <g key={m.id}>
                      <circle
                        cx={m.x}
                        cy={m.y}
                        r={isSel || isHover ? 2 : 1.4}
                        fill={dotColor(m.score)}
                        stroke={ringColor(m.policy_status)}
                        strokeWidth={isSel ? 1.4 : 0.9}
                        style={{ cursor: "pointer", transition: "r 0.15s, stroke-width 0.15s" }}
                        onClick={() => setSelected(m)}
                        onMouseEnter={() => setHoverId(m.id)}
                        onMouseLeave={() => setHoverId(null)}
                      />
                      {(isHover || isSel) && (
                        <>
                          <rect
                            x={Math.min(m.x + 2.5, 70)}
                            y={Math.max(m.y - 6, 0)}
                            width="28"
                            height="5"
                            rx="0.6"
                            fill="rgba(0,0,0,0.7)"
                            stroke="rgba(255,255,255,0.15)"
                            strokeWidth="0.15"
                          />
                          <text
                            x={Math.min(m.x + 3.2, 70.7)}
                            y={Math.max(m.y - 2.7, 3.3)}
                            fontSize="1.7"
                            fill="white"
                          >
                            {m.business.length > 22 ? m.business.slice(0, 22) + "…" : m.business}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* legend overlay */}
              <div className="absolute bottom-3 left-3 flex flex-col gap-1 rounded-md border border-white/10 bg-black/50 px-3 py-2 text-[10px] backdrop-blur">
                <div className="mb-1 font-semibold text-white/70">Score</div>
                <div className="flex items-center gap-2 text-white/60">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> ≥ 75
                </div>
                <div className="flex items-center gap-2 text-white/60">
                  <span className="h-2 w-2 rounded-full bg-amber-300" /> 60–74
                </div>
                <div className="flex items-center gap-2 text-white/60">
                  <span className="h-2 w-2 rounded-full bg-rose-400" /> &lt; 60
                </div>
              </div>
              <div className="absolute bottom-3 right-3 rounded-md border border-rose-300/20 bg-rose-500/[0.08] px-3 py-2 text-[10px] text-rose-200 backdrop-blur">
                Heat zones · risk-clustered blocks
              </div>
            </div>
          )}

          {/* Insight */}
          {data?.insight && (
            <div className="mt-4 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.04] p-4">
              <div className="flex items-center gap-2 text-xs text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                MGA insight
              </div>
              <div className="mt-1 text-sm text-white/80">{data.insight}</div>
            </div>
          )}
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-6"
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <div className="text-xs text-white/40">{selected.industry} · {selected.neighborhood}</div>
                  <h3 className="mt-1 text-xl font-semibold">{selected.business}</h3>
                  <div className="text-xs text-white/50">{selected.street_intersection}</div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-md p-1 text-white/40 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <div className="text-xs text-white/50">Readiness</div>
                  <div
                    className={`mt-1 text-2xl font-semibold ${
                      selected.score >= 75 ? "text-emerald-300" : selected.score >= 60 ? "text-amber-300" : "text-rose-300"
                    }`}
                  >
                    {selected.score}
                  </div>
                </div>
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                  <div className="text-xs text-white/50">Annual premium</div>
                  <div className="mt-1 text-2xl font-semibold gradient-text">
                    ${selected.premium.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <div className="text-xs text-white/50">Policy status</div>
                <div className="mt-1 flex items-center gap-2 text-sm">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      selected.policy_status === "bound"
                        ? "bg-emerald-400"
                        : selected.policy_status === "renewing"
                        ? "bg-cyan-400"
                        : selected.policy_status === "quoted"
                        ? "bg-violet-400"
                        : "bg-rose-400"
                    }`}
                  />
                  <span className="font-medium capitalize">{selected.policy_status}</span>
                </div>
              </div>

              {selected.recent_event && (
                <div className="mt-3 rounded-xl border border-amber-300/20 bg-amber-500/[0.05] p-3">
                  <div className="flex items-center gap-2 text-xs text-amber-300">
                    <TrendingUp className="h-3 w-3" />
                    Recent event
                  </div>
                  <div className="mt-1 text-sm text-white/80">{selected.recent_event}</div>
                </div>
              )}

              <button className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#050810]">
                Open underwriting packet <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          ) : (
            <div className="glass rounded-2xl p-6 text-center text-sm text-white/50">
              <MapIcon className="mx-auto mb-3 h-6 w-6 text-white/30" />
              Click any marker on the map to open its underwriting snapshot.
            </div>
          )}

          {/* Quick stats panel */}
          {data && (
            <div className="glass rounded-2xl p-4">
              <div className="mb-3 text-xs uppercase tracking-wider text-white/40">Map snapshot</div>
              <div className="space-y-2 text-sm">
                {[
                  { l: "Total policies on map", v: data.markers.length, c: "text-white/80" },
                  { l: "Bound", v: data.markers.filter((m) => m.policy_status === "bound").length, c: "text-emerald-300" },
                  { l: "Renewing", v: data.markers.filter((m) => m.policy_status === "renewing").length, c: "text-cyan-300" },
                  { l: "Lapsed", v: data.markers.filter((m) => m.policy_status === "lapsed").length, c: "text-rose-300" },
                  { l: "High-risk (<60)", v: data.markers.filter((m) => m.score < 60).length, c: "text-rose-300" },
                  { l: "Heat zones", v: data.heat_zones.length, c: "text-amber-300" },
                ].map((r) => (
                  <div key={r.l} className="flex justify-between border-b border-white/5 pb-2 last:border-0">
                    <span className="text-white/60">{r.l}</span>
                    <span className={r.c + " font-semibold"}>{r.v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
