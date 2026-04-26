"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  CloudRain,
  ExternalLink,
  Flame,
  Loader2,
  Radio,
  Waves,
  RefreshCcw,
} from "lucide-react";
import type { LiveFeed } from "@/lib/data/types";

const fmtAgo = (ts: number | string) => {
  const t = typeof ts === "number" ? ts : Date.parse(ts);
  const diff = Math.max(0, Date.now() - t);
  const m = Math.floor(diff / 60000);
  const h = Math.floor(m / 60);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const sevColor = (s: string) =>
  s === "Extreme"
    ? "text-rose-200 border-rose-400/40 bg-rose-500/[0.1]"
    : s === "Severe"
    ? "text-amber-200 border-amber-400/40 bg-amber-500/[0.08]"
    : s === "Moderate"
    ? "text-cyan-200 border-cyan-400/30 bg-cyan-500/[0.06]"
    : "text-white/70 border-white/10 bg-white/[0.03]";

const magColor = (m: number) =>
  m >= 5 ? "text-rose-300" : m >= 4 ? "text-amber-300" : m >= 3 ? "text-cyan-300" : "text-white/70";

export function LiveSignals() {
  const [feed, setFeed] = useState<LiveFeed | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0); // forces "X ago" refresh

  const load = async () => {
    try {
      const res = await fetch("/api/live-feed", { cache: "no-store" });
      if (res.ok) setFeed((await res.json()) as LiveFeed);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 30_000); // poll every 30s
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 10_000);
    return () => clearInterval(id);
  }, []);

  if (loading && !feed) {
    return (
      <div className="glass flex items-center gap-3 rounded-2xl p-4 text-sm text-white/60">
        <Loader2 className="h-4 w-4 animate-spin text-cyan-300" />
        Connecting to live data sources…
      </div>
    );
  }

  if (!feed) return null;

  return (
    <div className="glass overflow-hidden rounded-2xl">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <Radio className="h-3.5 w-3.5 text-emerald-300" />
          Live signals
        </div>
        <div className="flex items-center gap-3 text-[10px] text-white/45">
          <span>as of {fmtTime(feed.fetched_at)} · auto-refresh 30s</span>
          <button
            onClick={load}
            className="rounded-md p-1 text-white/40 hover:bg-white/[0.04] hover:text-white"
          >
            <RefreshCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Sources strip */}
      <div className="flex flex-wrap items-center gap-3 border-b border-white/5 bg-black/20 px-4 py-2 text-[10px]">
        {feed.sources.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5 text-white/55">
            <span className={`h-1.5 w-1.5 rounded-full ${s.ok ? "bg-emerald-400" : "bg-rose-400"}`} />
            <span className="text-white/65">{s.name}</span>
            <span className="text-white/35">· {s.count} · {s.took_ms}ms</span>
          </span>
        ))}
      </div>

      {/* 4-column body */}
      <div className="grid grid-cols-1 gap-px bg-white/5 md:grid-cols-2 xl:grid-cols-4">
        {/* Earthquakes */}
        <div className="bg-[#050810] p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-cyan-200">
            <Waves className="h-3.5 w-3.5" />
            USGS · California seismic · 24h
          </div>
          <div className="space-y-1.5">
            <AnimatePresence>
              {feed.quakes.length === 0 ? (
                <div className="text-xs text-white/40">No M2.5+ events in the last 24h.</div>
              ) : (
                feed.quakes.slice(0, 6).map((q) => (
                  <motion.div
                    key={q.id + tick}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-baseline gap-2 text-xs"
                  >
                    <span className={`w-10 flex-none font-mono text-sm font-semibold ${magColor(q.magnitude)}`}>
                      M{q.magnitude.toFixed(1)}
                    </span>
                    <span className="flex-1 truncate text-white/80">{q.place}</span>
                    <span className="text-[10px] text-white/40">{fmtAgo(q.ts)}</span>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Weather alerts */}
        <div className="bg-[#050810] p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-amber-200">
            <CloudRain className="h-3.5 w-3.5" />
            NWS · Alameda County · active
          </div>
          <div className="space-y-2">
            {feed.alerts.length === 0 ? (
              <div className="text-xs text-white/40">No active weather alerts.</div>
            ) : (
              feed.alerts.slice(0, 4).map((a) => (
                <div key={a.id} className={`rounded-md border px-2 py-1.5 text-xs ${sevColor(a.severity)}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{a.event}</span>
                    <span className="text-[10px] opacity-70">{a.severity}</span>
                  </div>
                  <div className="mt-0.5 line-clamp-2 opacity-85">{a.headline}</div>
                  <div className="mt-1 flex items-center gap-2 text-[10px] opacity-60">
                    <span>sent {fmtAgo(a.sent)}</span>
                    {a.url && (
                      <a
                        href={a.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 hover:opacity-100"
                      >
                        details <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* CA wildfires */}
        <div className="bg-[#050810] p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-rose-200">
            <Flame className="h-3.5 w-3.5" />
            NIFC · CA active wildfires
          </div>
          <div className="space-y-2">
            {feed.wildfires.length === 0 ? (
              <div className="text-xs text-white/40">No active CA fires reporting.</div>
            ) : (
              feed.wildfires.slice(0, 5).map((f) => {
                const acresLabel = f.acres >= 1000 ? `${(f.acres / 1000).toFixed(1)}k ac` : `${Math.round(f.acres)} ac`;
                const containedLabel = f.contained_pct === null || f.contained_pct === undefined
                  ? "—"
                  : `${Math.round(f.contained_pct)}% contained`;
                return (
                  <div key={f.id} className="text-xs">
                    <div className="flex items-baseline gap-2">
                      <span className="flex-1 truncate font-medium text-white/85">{f.name}</span>
                      <span className="text-[10px] text-rose-300">{acresLabel}</span>
                    </div>
                    <div className="text-[10px] text-white/45">
                      {f.county} · <span className="text-white/55">{containedLabel}</span> · disc. {fmtAgo(f.discovered)}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Oakland code cases */}
        <div className="bg-[#050810] p-4">
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-violet-200">
            <AlertTriangle className="h-3.5 w-3.5" />
            Oakland Open Data · recent cases
          </div>
          <div className="space-y-1.5">
            {feed.code_cases.length === 0 ? (
              <div className="text-xs text-white/40">No recent cases (or feed unavailable).</div>
            ) : (
              feed.code_cases.slice(0, 6).map((c) => (
                <div key={c.id} className="text-xs">
                  <div className="flex items-baseline gap-2">
                    <span className="flex-1 truncate text-white/85">
                      {c.description || c.case_type}
                    </span>
                    <span className="text-[10px] text-white/40">{fmtAgo(c.opened)}</span>
                  </div>
                  <div className="text-[10px] text-white/45">
                    <span className="text-white/55">{c.status}</span>
                    {c.address && c.address !== "Oakland, CA" && (
                      <> · {c.address}</>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer impact line */}
      <div className="border-t border-white/5 bg-cyan-500/[0.04] px-4 py-2 text-[10px] text-cyan-200">
        <Activity className="mr-1 inline h-3 w-3" />
        Every signal here is a public-data live feed — refreshed server-side every 60s, client polls every 30s.
      </div>
    </div>
  );
}
