"use client";
import { Shell } from "@/components/shell";
import { LiveSignals } from "@/components/live-signals";
import { fetchWithCache } from "@/lib/cache";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Network,
  RefreshCcw,
  Loader2,
  AlertCircle,
  Sparkles,
  Zap,
  X,
  Flame,
  CloudRain,
  Building2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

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
  stats: { total_exposure: number; policies_count: number; avg_score: number; flagged_patterns: number };
  model?: string;
};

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
  model?: string;
};

const NODE_STYLE: Record<NodeType, { color: string; ring: string; r: number; opacity: number }> = {
  neighborhood: { color: "#34d399", ring: "rgba(52,211,153,0.3)", r: 6.5, opacity: 0.18 },
  property: { color: "#e2e8f0", ring: "rgba(255,255,255,0.5)", r: 1.6, opacity: 1 },
  policy: { color: "#22d3ee", ring: "rgba(34,211,238,0.6)", r: 1.4, opacity: 1 },
  owner: { color: "#a78bfa", ring: "rgba(167,139,250,0.5)", r: 1.8, opacity: 1 },
  claim: { color: "#fb7185", ring: "rgba(251,113,133,0.6)", r: 1.5, opacity: 1 },
  weather: { color: "#fbbf24", ring: "rgba(251,191,36,0.5)", r: 2.4, opacity: 0.9 },
  inspector: { color: "#94a3b8", ring: "rgba(148,163,184,0.5)", r: 1.7, opacity: 1 },
};

const EDGE_COLOR: Record<Edge["type"], string> = {
  located_in: "rgba(52,211,153,0.18)",
  insured_at: "rgba(34,211,238,0.45)",
  owns: "rgba(167,139,250,0.4)",
  filed: "rgba(251,113,133,0.6)",
  affected_by: "rgba(251,191,36,0.5)",
  inspected: "rgba(148,163,184,0.5)",
  shares: "rgba(251,113,133,0.7)",
};

const PERILS = [
  { id: "fire", label: "Block fire · Telegraph", icon: Flame, peril: "Block fire", location: "Telegraph corridor" },
  { id: "flood", label: "Atmospheric river · Lake Merritt", icon: CloudRain, peril: "Atmospheric river flood", location: "Lake Merritt area" },
  { id: "quake", label: "Earthquake M5.5 · Hayward fault", icon: Zap, peril: "Earthquake M5.5", location: "Old Oakland" },
  { id: "civil", label: "Civil unrest · Uptown", icon: AlertCircle, peril: "Civil unrest", location: "Uptown Oakland" },
];

export default function OntologyPage() {
  const [ontology, setOntology] = useState<Ontology | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Node | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [cascade, setCascade] = useState<Cascade | null>(null);
  const [simulating, setSimulating] = useState(false);
  const [activePeril, setActivePeril] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const load = async (forceFresh = false) => {
    setLoading(true);
    setError(null);
    setSelected(null);
    setCascade(null);
    setActivePeril(null);
    try {
      const { value } = await fetchWithCache<Ontology & { error?: string }>(
        "ontology",
        async () => {
          const res = await fetch("/api/ontology", { method: "POST" });
          if (!res.ok) {
            const e = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(e.error ?? `error ${res.status}`);
          }
          return res.json();
        },
        { forceFresh }
      );
      if (value.error) throw new Error(value.error);
      setOntology(value as Ontology);
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const nodeById = useMemo(() => {
    const m = new Map<string, Node>();
    ontology?.nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [ontology]);

  // Build a 2-hop neighborhood for highlighting
  const focusedIds = useMemo(() => {
    const id = selected?.id ?? hoverId;
    if (!id || !ontology) return null;
    const oneHop = new Set<string>([id]);
    ontology.edges.forEach((e) => {
      if (e.source === id) oneHop.add(e.target);
      if (e.target === id) oneHop.add(e.source);
    });
    const twoHop = new Set<string>(oneHop);
    ontology.edges.forEach((e) => {
      if (oneHop.has(e.source)) twoHop.add(e.target);
      if (oneHop.has(e.target)) twoHop.add(e.source);
    });
    return twoHop;
  }, [selected, hoverId, ontology]);

  const cascadeIds = useMemo(() => {
    if (!cascade) return null;
    const s = new Set<string>([cascade.origin_node_id]);
    cascade.affected_nodes.forEach((a) => s.add(a.id));
    return s;
  }, [cascade]);

  const runScenario = async (p: typeof PERILS[number]) => {
    if (!ontology) return;
    setActivePeril(p.id);
    setSimulating(true);
    setCascade(null);
    setSelected(null);
    try {
      const res = await fetch("/api/concentration", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          peril: p.peril,
          location: p.location,
          ontology: {
            nodes: ontology.nodes.map((n) => ({
              id: n.id,
              type: n.type,
              label: n.label,
              meta: n.meta,
            })),
          },
        }),
      });
      if (!res.ok) {
        const e = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(e.error ?? `error ${res.status}`);
      }
      setCascade((await res.json()) as Cascade);
    } catch (err) {
      setError(err instanceof Error ? err.message : "scenario failed");
      setActivePeril(null);
    } finally {
      setSimulating(false);
    }
  };

  const fmtMoney = (n: number) =>
    n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${n.toLocaleString()}`;

  return (
    <Shell>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
            <Network className="h-3.5 w-3.5" />
            Risk Ontology · Palantir-grade
            {ontology?.model && (
              <span className="ml-1 rounded-full border border-cyan-400/30 bg-cyan-400/[0.06] px-2 py-0.5 text-[10px] tracking-normal normal-case text-cyan-200">
                live · {ontology.model}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Every policy. Every owner. Every claim. <span className="gradient-text">One graph.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-white/60">
            Click any node — its 2-hop neighborhood lights up. Run a peril scenario — watch the cascade. This is the single pane of glass an MGA actually needs.
          </p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={loading}
          className="flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/[0.06] px-4 py-2 text-sm text-cyan-200 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
          Rebuild ontology
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-4 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {/* Real-time signals */}
      <div className="mb-6">
        <LiveSignals />
      </div>

      {/* Stats strip */}
      {ontology && (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { l: "Nodes", v: ontology.nodes.length, c: "from-cyan-400/30" },
            { l: "Edges", v: ontology.edges.length, c: "from-violet-400/30" },
            { l: "Total exposure", v: fmtMoney(ontology.stats.total_exposure), c: "from-emerald-400/30" },
            { l: "Patterns flagged", v: ontology.stats.flagged_patterns, c: "from-rose-400/30" },
          ].map((k) => (
            <div
              key={k.l}
              className={`rounded-2xl border border-white/5 bg-gradient-to-br ${k.c} to-transparent p-4`}
            >
              <div className="text-xs text-white/60">{k.l}</div>
              <div className="mt-1 text-2xl font-semibold">{k.v}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Graph canvas */}
        <div className="glass relative overflow-hidden rounded-2xl p-4 lg:col-span-2">
          {loading && !ontology ? (
            <div className="flex h-[600px] flex-col items-center justify-center gap-3 text-white/50">
              <Loader2 className="h-7 w-7 animate-spin text-cyan-300" />
              Generating risk ontology…
            </div>
          ) : ontology ? (
            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/5 bg-[#02060e]">
              <svg ref={svgRef} viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                {/* dotted backdrop */}
                <defs>
                  <pattern id="ont-dots" x="0" y="0" width="3" height="3" patternUnits="userSpaceOnUse">
                    <circle cx="0.5" cy="0.5" r="0.2" fill="rgba(255,255,255,0.05)" />
                  </pattern>
                  <radialGradient id="cascade-glow">
                    <stop offset="0%" stopColor="rgba(251,113,133,0.6)" />
                    <stop offset="100%" stopColor="rgba(251,113,133,0)" />
                  </radialGradient>
                </defs>
                <rect width="100" height="100" fill="url(#ont-dots)" />

                {/* Cascade glow at origin */}
                {cascade && nodeById.get(cascade.origin_node_id) && (
                  <motion.circle
                    initial={{ r: 5 }}
                    animate={{ r: 18, opacity: [0.6, 0.2, 0.6] }}
                    transition={{ duration: 2.4, repeat: Infinity }}
                    cx={nodeById.get(cascade.origin_node_id)!.x}
                    cy={nodeById.get(cascade.origin_node_id)!.y}
                    fill="url(#cascade-glow)"
                  />
                )}

                {/* Edges */}
                {ontology.edges.map((e, i) => {
                  const a = nodeById.get(e.source);
                  const b = nodeById.get(e.target);
                  if (!a || !b) return null;
                  const dim = focusedIds && !(focusedIds.has(e.source) && focusedIds.has(e.target));
                  const onCascade =
                    cascadeIds && cascadeIds.has(e.source) && cascadeIds.has(e.target);
                  return (
                    <line
                      key={i}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={onCascade ? "rgba(251,113,133,0.9)" : EDGE_COLOR[e.type]}
                      strokeWidth={onCascade ? 0.4 : (e.weight ?? 0.7) * 0.32}
                      strokeOpacity={dim && !onCascade ? 0.08 : 1}
                      strokeDasharray={e.type === "shares" ? "0.6 0.4" : undefined}
                    />
                  );
                })}

                {/* Neighborhood blobs (drawn first behind nodes) */}
                {ontology.nodes
                  .filter((n) => n.type === "neighborhood")
                  .map((n) => {
                    const style = NODE_STYLE.neighborhood;
                    const dim = focusedIds && !focusedIds.has(n.id);
                    return (
                      <g key={n.id}>
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={style.r * 1.6}
                          fill={style.color}
                          opacity={dim ? 0.04 : style.opacity}
                        />
                        <text
                          x={n.x}
                          y={n.y - style.r - 1.2}
                          fontSize="2.2"
                          fill={dim ? "rgba(255,255,255,0.25)" : "rgba(52,211,153,0.85)"}
                          textAnchor="middle"
                          fontWeight="600"
                        >
                          {n.label}
                        </text>
                      </g>
                    );
                  })}

                {/* All other nodes */}
                {ontology.nodes
                  .filter((n) => n.type !== "neighborhood")
                  .map((n) => {
                    const style = NODE_STYLE[n.type];
                    const isHover = hoverId === n.id;
                    const isSel = selected?.id === n.id;
                    const dim = focusedIds && !focusedIds.has(n.id);
                    const inCascade = cascadeIds?.has(n.id);
                    const r = (style.r ?? 1.5) * (n.size ? 0.6 + n.size * 0.2 : 1) * (isSel || isHover ? 1.3 : 1);
                    return (
                      <g
                        key={n.id}
                        onClick={() => setSelected(n)}
                        onMouseEnter={() => setHoverId(n.id)}
                        onMouseLeave={() => setHoverId(null)}
                        style={{ cursor: "pointer" }}
                      >
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={r}
                          fill={style.color}
                          stroke={inCascade ? "#fb7185" : style.ring}
                          strokeWidth={isSel || inCascade ? 0.7 : 0.35}
                          opacity={dim && !inCascade ? 0.18 : style.opacity}
                          style={{ transition: "r 0.18s, stroke-width 0.18s, opacity 0.2s" }}
                        />
                        {(isHover || isSel) && (
                          <>
                            <rect
                              x={Math.min(n.x + 1.5, 70)}
                              y={Math.max(n.y - 5, 0)}
                              width="28"
                              height="4.2"
                              rx="0.6"
                              fill="rgba(0,0,0,0.78)"
                              stroke="rgba(255,255,255,0.18)"
                              strokeWidth="0.12"
                            />
                            <text
                              x={Math.min(n.x + 2.2, 70.7)}
                              y={Math.max(n.y - 2, 3)}
                              fontSize="1.7"
                              fill="white"
                            >
                              {n.label.length > 22 ? n.label.slice(0, 22) + "…" : n.label}
                            </text>
                          </>
                        )}
                      </g>
                    );
                  })}
              </svg>

              {/* Legend */}
              <div className="absolute bottom-3 left-3 flex flex-col gap-1 rounded-md border border-white/10 bg-black/55 px-3 py-2 text-[10px] backdrop-blur">
                {(["policy", "property", "owner", "claim", "weather", "inspector", "neighborhood"] as NodeType[]).map(
                  (t) => (
                    <div key={t} className="flex items-center gap-2 text-white/65">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ background: NODE_STYLE[t].color }}
                      />
                      <span className="capitalize">{t}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          ) : null}

          {/* Insight */}
          {ontology?.insight && !cascade && (
            <div className="mt-4 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.04] p-4">
              <div className="flex items-center gap-2 text-xs text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                Cross-cluster insight
              </div>
              <div className="mt-1 text-sm text-white/85">{ontology.insight}</div>
            </div>
          )}

          {/* Cascade narrative */}
          {cascade && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/[0.06] p-4"
            >
              <div className="flex items-center gap-2 text-xs text-rose-300">
                <Flame className="h-3.5 w-3.5" />
                Cascade · {cascade.peril} · {cascade.location}
              </div>
              <div className="mt-1 text-sm text-white/85">{cascade.narrative}</div>
            </motion.div>
          )}
        </div>

        {/* Right rail */}
        <div className="space-y-4">
          {/* Scenario picker */}
          <div className="glass rounded-2xl p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium">
              <Zap className="h-4 w-4 text-amber-300" />
              Concentration scenario
            </div>
            <div className="space-y-2">
              {PERILS.map((p) => {
                const active = activePeril === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => runScenario(p)}
                    disabled={simulating || !ontology}
                    className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition disabled:opacity-50 ${
                      active
                        ? "border-rose-400/50 bg-rose-500/[0.08] text-rose-100"
                        : "border-white/10 bg-white/[0.02] hover:border-amber-400/30 hover:bg-white/[0.04]"
                    }`}
                  >
                    <p.icon className={`h-4 w-4 flex-none ${active ? "text-rose-300" : "text-amber-300"}`} />
                    <span className="flex-1">{p.label}</span>
                    {simulating && active && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  </button>
                );
              })}
            </div>
            {cascade && (
              <button
                onClick={() => {
                  setCascade(null);
                  setActivePeril(null);
                }}
                className="mt-3 w-full rounded-md border border-white/10 px-3 py-1.5 text-xs text-white/60 hover:bg-white/5"
              >
                Clear scenario
              </button>
            )}
          </div>

          {/* Selected node OR cascade results */}
          <AnimatePresence mode="wait">
            {cascade ? (
              <motion.div
                key="cascade"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl p-5"
              >
                <div className="text-xs uppercase tracking-wider text-rose-300">Projected exposure</div>
                <div className="mt-1 text-3xl font-semibold gradient-text-amber">
                  {fmtMoney(cascade.total_gross_exposure)}
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                    <div className="text-xs text-white/50">{cascade.reinsurance.retention_layer.name}</div>
                    <div className="mt-1 flex items-center justify-between text-sm">
                      <span>Retention absorbed</span>
                      <span className="font-semibold">
                        {fmtMoney(cascade.reinsurance.retention_layer.absorbed)} /{" "}
                        <span className="text-white/40">{fmtMoney(cascade.reinsurance.retention_layer.limit)}</span>
                      </span>
                    </div>
                  </div>

                  {cascade.reinsurance.cession_layers.map((c, i) => (
                    <div key={i} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/50">{c.name}</span>
                        <span className="text-cyan-300">{c.reinsurer}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-sm">
                        <span>Ceded</span>
                        <span className="font-semibold">
                          {fmtMoney(c.absorbed)} / <span className="text-white/40">{fmtMoney(c.limit)}</span>
                        </span>
                      </div>
                    </div>
                  ))}

                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/[0.08] p-3">
                    <div className="flex items-center gap-2 text-xs text-emerald-300">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Net to District Cover
                    </div>
                    <div className="mt-1 text-2xl font-semibold text-emerald-300">
                      {fmtMoney(cascade.reinsurance.net_to_district_cover)}
                    </div>
                    <div className="mt-1 flex gap-2 text-[10px]">
                      {cascade.reinsurance.treaty_triggered && (
                        <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-amber-200">
                          treaty triggered
                        </span>
                      )}
                      {cascade.reinsurance.cat_bond_triggered && (
                        <span className="rounded-full bg-rose-400/15 px-2 py-0.5 text-rose-200">
                          cat bond fired
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="mt-5 border-t border-white/5 pt-4">
                  <div className="mb-2 text-xs uppercase tracking-wider text-white/50">Cascade timeline</div>
                  <div className="space-y-1.5">
                    {cascade.timeline.map((t, i) => (
                      <div key={i} className="flex items-baseline gap-2 text-xs">
                        <span className="w-12 flex-none font-mono text-white/40">{t.offset}</span>
                        <span className="flex-1 text-white/75">{t.event}</span>
                        <span className="text-rose-300">{fmtMoney(t.cumulative_loss)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.05] p-3 text-sm">
                  <div className="flex items-center gap-2 text-xs text-cyan-300">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Recommendation
                  </div>
                  <div className="mt-1 text-white/85">{cascade.recommendation}</div>
                </div>
              </motion.div>
            ) : selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl p-5"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-white/40">{selected.type}</div>
                    <div className="mt-0.5 text-lg font-semibold">{selected.label}</div>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    className="rounded-md p-1 text-white/40 hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {selected.meta && Object.keys(selected.meta).length > 0 && (
                  <div className="space-y-1.5 text-xs">
                    {Object.entries(selected.meta).map(([k, v]) => (
                      <div key={k} className="flex items-baseline justify-between gap-2 border-b border-white/5 pb-1 last:border-0">
                        <span className="text-white/50">{k.replace(/_/g, " ")}</span>
                        <span className="text-white/85">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 rounded-md border border-white/5 bg-white/[0.02] p-3 text-xs text-white/55">
                  <div className="mb-1 flex items-center gap-1 text-white/40">
                    <Network className="h-3 w-3" /> 2-hop neighborhood
                  </div>
                  {focusedIds && (
                    <div className="text-cyan-300">{focusedIds.size} connected nodes</div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl p-6 text-sm text-white/55"
              >
                <Building2 className="mb-3 h-6 w-6 text-white/30" />
                <div>Click any node to inspect it.</div>
                <div className="mt-1 text-xs text-white/40">Or run a peril scenario to see the cascade.</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Shell>
  );
}
