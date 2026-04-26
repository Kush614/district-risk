"use client";
import { Shell } from "@/components/shell";
import { LiveSignals } from "@/components/live-signals";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Building2,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertTriangle,
  AlertCircle,
  Info,
  RefreshCcw,
  Loader2,
  Sparkles,
  ArrowUpRight,
  Activity,
} from "lucide-react";

type Risk = {
  business: string;
  industry: string;
  neighborhood: string;
  score: number;
  premium: number;
  loss_runs: number;
  trend: "up" | "down" | "flat";
  flag: string;
};

type Binding = {
  business: string;
  industry: string;
  premium: number;
  score: number;
  ts: string;
};

type Portfolio = {
  gwp_ytd: number;
  policies_in_force: number;
  loss_ratio_pct: number;
  avg_readiness: number;
  bind_rate_pct: number;
  premium_trend: { month: string; gwp: number; loss_ratio: number }[];
  industry_mix: { industry: string; pct: number; policies: number }[];
  neighborhoods: { name: string; policies: number; avg_score: number }[];
  top_risks: Risk[];
  recent_bindings: Binding[];
  alerts: { severity: "info" | "warn" | "critical"; title: string; detail: string }[];
  model?: string;
};

const PIE_COLORS = ["#22d3ee", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#f472b6"];

export default function PortfolioPage() {
  const [data, setData] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/portfolio", { method: "POST" });
      if (!res.ok) {
        const e = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(e.error ?? `error ${res.status}`);
      }
      setData((await res.json()) as Portfolio);
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading && !data) {
    return (
      <Shell>
        <div className="flex h-[60vh] flex-col items-center justify-center gap-4 text-white/50">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
          <div>Streaming book of business from IonRouter…</div>
        </div>
      </Shell>
    );
  }

  if (error || !data) {
    return (
      <Shell>
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-6 text-rose-200">
          <div className="flex items-center gap-2 text-sm font-medium">
            <AlertCircle className="h-4 w-4" />
            {error ?? "No portfolio data"}
          </div>
          <button
            onClick={load}
            className="mt-3 rounded-md border border-rose-300/30 px-3 py-1.5 text-xs hover:bg-rose-500/[0.1]"
          >
            Retry
          </button>
        </div>
      </Shell>
    );
  }

  const fmtMoney = (n: number) =>
    n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${n.toLocaleString()}`;

  const sevColor = (s: string) =>
    s === "critical"
      ? "border-rose-400/40 bg-rose-500/[0.08] text-rose-200"
      : s === "warn"
      ? "border-amber-400/40 bg-amber-500/[0.08] text-amber-200"
      : "border-cyan-400/30 bg-cyan-500/[0.06] text-cyan-200";
  const sevIcon = (s: string) =>
    s === "critical" ? AlertCircle : s === "warn" ? AlertTriangle : Info;

  return (
    <Shell>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
            <Building2 className="h-3.5 w-3.5" />
            District Cover · MGA Command Room
            {data.model && (
              <span className="ml-1 rounded-full border border-cyan-400/30 bg-cyan-400/[0.06] px-2 py-0.5 text-[10px] tracking-normal normal-case text-cyan-200">
                live · {data.model}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Book of business, <span className="gradient-text">live.</span>
          </h1>
          <p className="mt-2 text-white/60">
            Every policy bound, every loss filed, every score change — in one room. Refreshed by an LLM each open.
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/[0.06] px-4 py-2 text-sm text-cyan-200 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
          Refresh book
        </button>
      </div>

      {/* Real-time public-data signals */}
      <div className="mb-6">
        <LiveSignals />
      </div>

      {/* Top stat strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        {[
          { l: "GWP YTD", v: fmtMoney(data.gwp_ytd), c: "from-cyan-400/30" },
          { l: "Policies in force", v: data.policies_in_force.toLocaleString(), c: "from-emerald-400/30" },
          {
            l: "Loss ratio",
            v: `${data.loss_ratio_pct.toFixed(1)}%`,
            c: data.loss_ratio_pct < 50 ? "from-emerald-400/30" : "from-rose-400/30",
          },
          { l: "Avg readiness", v: `${data.avg_readiness}/100`, c: "from-violet-400/30" },
          { l: "Bind rate", v: `${data.bind_rate_pct.toFixed(0)}%`, c: "from-cyan-400/30" },
        ].map((k, i) => (
          <motion.div
            key={k.l}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`relative overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br ${k.c} to-transparent p-5`}
          >
            <div className="text-xs text-white/60">{k.l}</div>
            <div className="mt-2 text-3xl font-semibold tracking-tight">{k.v}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">GWP &amp; Loss Ratio · 12-month</div>
              <div className="text-xs text-white/50">cyan = GWP · rose = loss ratio</div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.premium_trend}>
                <defs>
                  <linearGradient id="gwp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="lr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fb7185" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#fb7185" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="month" stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis yAxisId="l" stroke="#22d3ee" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                <YAxis yAxisId="r" orientation="right" stroke="#fb7185" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ background: "#050810", border: "1px solid #ffffff20", borderRadius: 8 }} />
                <Area yAxisId="l" type="monotone" dataKey="gwp" stroke="#22d3ee" strokeWidth={2.5} fill="url(#gwp)" />
                <Area yAxisId="r" type="monotone" dataKey="loss_ratio" stroke="#fb7185" strokeWidth={2} fill="url(#lr)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="mb-3 text-sm font-medium">Industry mix</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.industry_mix}
                  dataKey="pct"
                  nameKey="industry"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={2}
                >
                  {data.industry_mix.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Alerts strip */}
      {data.alerts.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
          {data.alerts.map((a, i) => {
            const Icon = sevIcon(a.severity);
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i }}
                className={`rounded-2xl border p-4 ${sevColor(a.severity)}`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                  <Icon className="h-3.5 w-3.5" />
                  {a.severity}
                </div>
                <div className="mt-2 text-sm font-medium">{a.title}</div>
                <div className="mt-1 text-xs opacity-80">{a.detail}</div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Bottom: top risks + bindings + neighborhoods */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Top risks */}
        <div className="glass overflow-hidden rounded-2xl lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/5 p-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertTriangle className="h-4 w-4 text-amber-300" />
              Top risks · review queue
            </div>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">
              {data.top_risks.length} flagged
            </span>
          </div>
          <div className="divide-y divide-white/5">
            {data.top_risks.map((r) => {
              const TrendIcon = r.trend === "up" ? TrendingUp : r.trend === "down" ? TrendingDown : Minus;
              return (
                <div key={r.business} className="grid grid-cols-12 items-center gap-3 px-4 py-3 text-sm">
                  <div className="col-span-4">
                    <div className="font-medium">{r.business}</div>
                    <div className="text-xs text-white/50">
                      {r.industry} · {r.neighborhood}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className={`text-base font-semibold ${r.score < 50 ? "text-rose-300" : r.score < 65 ? "text-amber-300" : "text-emerald-300"}`}>
                      {r.score}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-white/50">
                      <TrendIcon className="h-3 w-3" />
                      {r.trend}
                    </div>
                  </div>
                  <div className="col-span-2 text-right text-xs text-white/70">
                    ${r.premium.toLocaleString()}/yr
                  </div>
                  <div className="col-span-1 text-center">
                    <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] text-rose-200">
                      {r.loss_runs} loss
                    </span>
                  </div>
                  <div className="col-span-3 truncate text-xs text-amber-200">{r.flag}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent bindings + neighborhoods */}
        <div className="space-y-6">
          <div className="glass overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/5 p-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Activity className="h-4 w-4 text-emerald-300" />
                Recent bindings
              </div>
            </div>
            <div className="divide-y divide-white/5">
              {data.recent_bindings.map((b, i) => (
                <motion.div
                  key={b.business + i}
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                  className="flex items-center justify-between px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{b.business}</div>
                    <div className="text-xs text-white/50">
                      {b.industry} · score {b.score}
                    </div>
                  </div>
                  <div className="ml-3 text-right">
                    <div className="inline-flex items-center gap-1 text-sm text-emerald-300">
                      <ArrowUpRight className="h-3 w-3" />${b.premium.toLocaleString()}
                    </div>
                    <div className="text-xs text-white/40">{b.ts}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              Neighborhood concentration
            </div>
            <div className="space-y-2">
              {data.neighborhoods.map((n) => (
                <div key={n.name} className="flex items-center gap-3 text-sm">
                  <div className="w-24 truncate text-white/70">{n.name}</div>
                  <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                      style={{ width: `${Math.min(100, (n.policies / Math.max(...data.neighborhoods.map((x) => x.policies))) * 100)}%` }}
                    />
                  </div>
                  <div className="w-10 text-right text-xs text-white/60">{n.policies}</div>
                  <div className={`w-8 text-right text-xs ${n.avg_score >= 70 ? "text-emerald-300" : n.avg_score >= 60 ? "text-amber-300" : "text-rose-300"}`}>
                    {n.avg_score}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
