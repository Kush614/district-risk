"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Camera,
  Zap,
  Network,
  Building2,
  ListChecks,
  FileText,
  Loader2,
  AlertCircle,
  ArrowRight,
  Flame,
  Lock,
  DoorOpen,
  Droplet,
  Eye,
  ShieldCheck,
  TrendingDown,
  Check,
  X,
  ShieldPlus,
  Clock,
  CloudRain,
  Wifi,
  Activity,
  RefreshCcw,
  Building,
} from "lucide-react";
import { LiveSignals } from "@/components/live-signals";
import { LanguageToggle } from "@/components/language-toggle";
import { SpeakButton } from "@/components/speak-button";
import type { Lang } from "@/lib/i18n";
import { useLang } from "@/lib/lang-context";
import { fetchWithCache, replayStream, clearCache, listCacheKeys, setCache, getCache } from "@/lib/cache";
import { Download, Trash2, CheckCircle2 } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────
// Types

type Factor = { id: string; iconKey: string; label: string; status: "good" | "warn" | "bad"; detail: string; premiumDelta: number };
type Grading = { overall_score: number; summary: string; factors: { name: string; icon: string; status: "good" | "warn" | "bad"; detail: string; premium_delta: number }[] };

type SimStep = { hour_offset: string; title: string; detail: string; category: "incident" | "response" | "claim" | "payout" };
type CoverageItem = { name: string; in_policy: boolean; estimated_loss: number; paid: number; gap: number };
type Sim = {
  peril: string;
  scenario_title: string;
  narrative: string;
  total_estimated_loss: number;
  total_paid: number;
  total_gap: number;
  timeline: SimStep[];
  coverage_breakdown: CoverageItem[];
  recommendation: { action: string; rider: string; cost_per_month: number; closes_gap: number };
};

type Cascade = {
  peril: string;
  location: string;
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
};

type Risk = { business: string; industry: string; neighborhood: string; score: number; premium: number; flag: string };
type Portfolio = {
  gwp_ytd: number;
  policies_in_force: number;
  loss_ratio_pct: number;
  avg_readiness: number;
  top_risks: Risk[];
};

// ─────────────────────────────────────────────────────────────────────
// Constants

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  fire: Flame,
  lock: Lock,
  door: DoorOpen,
  slip: Droplet,
  camera: Eye,
  signage: AlertCircle,
  ada: AlertCircle,
  other: AlertCircle,
};

const PERILS = [
  { id: "fire", label: "Kitchen fire", icon: Flame },
  { id: "theft", label: "Smash-and-grab", icon: Lock },
  { id: "slip", label: "Slip-and-fall lawsuit", icon: Droplet },
  { id: "cyber", label: "POS data breach", icon: Wifi },
  { id: "equipment", label: "Walk-in freezer fails", icon: Zap },
  { id: "storm", label: "Atmospheric river flood", icon: CloudRain },
] as const;

const CASCADE_PERILS = [
  { id: "block-fire", label: "Block fire · Telegraph", peril: "Block fire", location: "Telegraph corridor" },
  { id: "flood", label: "Atmospheric river · Lake Merritt", peril: "Atmospheric river flood", location: "Lake Merritt area" },
  { id: "quake", label: "M5.5 quake · Hayward fault", peril: "Earthquake M5.5", location: "Old Oakland" },
  { id: "civil", label: "Civil unrest · Uptown", peril: "Civil unrest", location: "Uptown Oakland" },
] as const;

const TABS = [
  { id: "quote", label: "Quote", icon: Camera },
  { id: "simulate", label: "What-if", icon: Zap },
  { id: "ontology", label: "Cascade", icon: Network },
  { id: "portfolio", label: "Portfolio", icon: Building2 },
  { id: "plan", label: "Plan", icon: ListChecks },
  { id: "broker", label: "Packet", icon: FileText },
] as const;

type TabId = (typeof TABS)[number]["id"];

// ─────────────────────────────────────────────────────────────────────
// Page

export default function Console() {
  const [tab, setTab] = useState<TabId>("quote");
  const { lang, setLang } = useLang();
  const [preloadState, setPreloadState] = useState<{ status: "idle" | "running" | "done"; done: number; total: number; error?: string }>({ status: "idle", done: 0, total: 0 });
  const [cacheCount, setCacheCount] = useState(0);

  // Update cache count on mount + after preload
  useEffect(() => {
    setCacheCount(listCacheKeys().length);
  }, [preloadState.status]);

  const fmt = (n: number) =>
    n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${n.toLocaleString()}`;

  const preload = async () => {
    if (preloadState.status === "running") return;

    // Define every cacheable demo asset for this run.
    const langs: Lang[] = ["en", "es", "zh", "vi"];
    const tasks: { key: string; run: () => Promise<unknown> }[] = [];

    // Quote text grade — per language
    for (const l of langs) {
      tasks.push({
        key: `quote-grade-${l}`,
        run: async () => {
          const res = await fetch("/api/grade-storefront", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              business_name: "Oakland Bagels",
              address: "2348 Telegraph Ave, Oakland CA 94612",
              business_type: "Class A retail · bagel shop · 1,420 sqft",
              lang: l,
            }),
          });
          return res.json();
        },
      });
    }

    // Quote streaming reasoning — collect full text per language
    for (const l of langs) {
      tasks.push({
        key: `quote-reasoning-${l}`,
        run: async () => {
          const res = await fetch("/api/underwrite-stream", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              business_name: "Oakland Bagels",
              address: "2348 Telegraph Ave, Oakland CA 94612",
              business_type: "Class A retail · bagel shop · 1,420 sqft",
              lang: l,
            }),
          });
          if (!res.ok || !res.body) return "";
          const reader = res.body.getReader();
          const dec = new TextDecoder();
          let acc = "";
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            acc += dec.decode(value, { stream: true });
          }
          return acc;
        },
      });
    }

    // Plan — per language
    for (const l of langs) {
      tasks.push({
        key: `plan-${l}`,
        run: async () => {
          const res = await fetch("/api/action-plan", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              business_name: "Oakland Bagels",
              business_type: "Class A retail · bagel shop · 1,420 sqft",
              address: "2348 Telegraph Ave",
              current_score: 78,
              flagged_factors: ["Sidewalk slip risk", "Egress signage non-illuminated"],
              lang: l,
            }),
          });
          return res.json();
        },
      });
    }

    // Simulate — 6 perils × English (other langs lazy)
    for (const p of PERILS) {
      tasks.push({
        key: `simulate-${p.id}-en`,
        run: async () => {
          const res = await fetch("/api/simulate", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ peril: p.label, business: "Oakland Bagels", lang: "en" }),
          });
          return res.json();
        },
      });
    }

    // Cascade — 4 scenarios
    for (const c of CASCADE_PERILS) {
      tasks.push({
        key: `cascade-${c.id}`,
        run: async () => {
          const res = await fetch("/api/concentration", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ peril: c.peril, location: c.location, ontology: { nodes: [] } }),
          });
          return res.json();
        },
      });
    }

    // Portfolio
    tasks.push({
      key: `portfolio`,
      run: async () => {
        const res = await fetch("/api/portfolio", { method: "POST" });
        return res.json();
      },
    });

    // Map (real Oakland businesses + heat zones)
    tasks.push({
      key: `map`,
      run: async () => {
        const res = await fetch("/api/map", { method: "POST" });
        return res.json();
      },
    });

    // Ontology (full force-directed graph)
    tasks.push({
      key: `ontology`,
      run: async () => {
        const res = await fetch("/api/ontology", { method: "POST" });
        return res.json();
      },
    });

    // Simulate — extra languages for the 3 most-likely-demoed perils
    const LIKELY_DEMO_PERILS = PERILS.filter((p) => ["fire", "cyber", "storm"].includes(p.id));
    const NON_EN_LANGS: Lang[] = ["es", "zh", "vi"];
    for (const p of LIKELY_DEMO_PERILS) {
      for (const l of NON_EN_LANGS) {
        tasks.push({
          key: `simulate-${p.id}-${l}`,
          run: async () => {
            const res = await fetch("/api/simulate", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ peril: p.label, business: "Oakland Bagels", lang: l }),
            });
            return res.json();
          },
        });
      }
    }

    setPreloadState({ status: "running", done: 0, total: tasks.length });

    // Fire in parallel batches of 3 to avoid overwhelming the API
    const BATCH = 3;
    let done = 0;
    for (let i = 0; i < tasks.length; i += BATCH) {
      const batch = tasks.slice(i, i + BATCH);
      await Promise.all(
        batch.map(async (t) => {
          try {
            const value = await t.run();
            setCache(t.key, value);
          } catch {
            /* skip; live fallback will handle */
          }
          done++;
          setPreloadState((s) => ({ ...s, done }));
        })
      );
    }

    setPreloadState({ status: "done", done: tasks.length, total: tasks.length });
  };

  const wipe = () => {
    if (preloadState.status === "running") return;
    clearCache();
    setPreloadState({ status: "idle", done: 0, total: 0 });
    setCacheCount(0);
  };

  return (
    <div className="min-h-screen bg-[#050810]">
      {/* Sticky top bar */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#050810]/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 glow-cyan">
              <ShieldCheck className="h-4 w-4 text-[#050810]" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">District Risk · Console</div>
              <div className="text-[10px] text-white/40">Oakland Bagels · 2348 Telegraph Ave · For District Cover</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle value={lang} onChange={setLang} />
            {/* Preload control */}
            <div className="flex items-center gap-1">
              <button
                onClick={preload}
                disabled={preloadState.status === "running"}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition disabled:opacity-50 ${
                  preloadState.status === "done"
                    ? "border-emerald-400/40 bg-emerald-500/[0.08] text-emerald-200"
                    : "border-white/10 bg-white/[0.03] text-white/70 hover:bg-white/[0.06]"
                }`}
                title={
                  preloadState.status === "done"
                    ? "Demo cache loaded — server-independent playback"
                    : preloadState.status === "running"
                    ? `Preloading… ${preloadState.done}/${preloadState.total}`
                    : "Preload all demo data into browser storage"
                }
              >
                {preloadState.status === "running" ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : preloadState.status === "done" ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <Download className="h-3 w-3" />
                )}
                {preloadState.status === "running"
                  ? `Preload ${preloadState.done}/${preloadState.total}`
                  : preloadState.status === "done"
                  ? `Demo ready · ${cacheCount} cached`
                  : cacheCount > 0
                  ? `Preload (${cacheCount} cached)`
                  : "Preload demo"}
              </button>
              {cacheCount > 0 && preloadState.status !== "running" && (
                <button
                  onClick={wipe}
                  className="rounded-full border border-white/10 bg-white/[0.03] p-1.5 text-white/40 hover:bg-rose-500/10 hover:text-rose-300"
                  title="Clear demo cache"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
            <Link
              href="/"
              className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/60 hover:bg-white/5"
            >
              Marketing site
            </Link>
          </div>
        </div>

        {/* Tab strip */}
        <div className="mx-auto max-w-7xl border-t border-white/5 px-6">
          <div className="flex gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition ${
                    active ? "text-cyan-200" : "text-white/55 hover:text-white"
                  }`}
                >
                  <t.icon className="h-4 w-4" />
                  {t.label}
                  {active && (
                    <motion.div
                      layoutId="tab-underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-400 to-emerald-400"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Live signals always visible */}
      <div className="mx-auto max-w-7xl px-6 pt-6">
        <LiveSignals />
      </div>

      {/* Active tab content */}
      <main className="mx-auto max-w-7xl px-6 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {tab === "quote" && <QuoteScene lang={lang} fmt={fmt} />}
            {tab === "simulate" && <SimulateScene lang={lang} fmt={fmt} />}
            {tab === "ontology" && <CascadeScene lang={lang} fmt={fmt} />}
            {tab === "portfolio" && <PortfolioScene fmt={fmt} />}
            {tab === "plan" && <PlanScene lang={lang} />}
            {tab === "broker" && <BrokerScene />}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="mx-auto max-w-7xl border-t border-white/5 px-6 py-6 text-xs text-white/40">
        Built for Plug &amp; Play SMB Innovation Sprint · Track 2 · District Risk · Powered by IonRouter, ElevenLabs, USGS, NWS, NIFC, Oakland Open Data, OpenStreetMap.
      </footer>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// SCENE: Quote (text + streaming reasoning + factors + voice)

function QuoteScene({ lang, fmt }: { lang: Lang; fmt: (n: number) => string }) {
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const [reasoning, setReasoning] = useState("");
  const [grading, setGrading] = useState<{ score: number; summary: string; factors: Factor[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"live" | "cache" | null>(null);
  const hasRunRef = useRef(false);

  const streamRef = useRef<AbortController | null>(null);

  const run = async () => {
    setPhase("loading");
    setReasoning("");
    setGrading(null);
    setError(null);

    const payload = {
      business_name: "Oakland Bagels",
      address: "2348 Telegraph Ave, Oakland CA 94612",
      business_type: "Class A retail · bagel shop · 1,420 sqft",
      lang,
    };

    // Reasoning — try cache replay first
    streamRef.current?.abort();
    streamRef.current = new AbortController();
    (async () => {
      const cached = getCache<string>(`quote-reasoning-${lang}`);
      if (cached) {
        await replayStream(cached, (chunk) => setReasoning((s) => s + chunk), streamRef.current!.signal);
        return;
      }
      try {
        const r = await fetch("/api/underwrite-stream", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
          signal: streamRef.current!.signal,
        });
        if (!r.ok || !r.body) return;
        const reader = r.body.getReader();
        const dec = new TextDecoder();
        let acc = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = dec.decode(value, { stream: true });
          acc += chunk;
          setReasoning((s) => s + chunk);
        }
        // Cache full text for next time
        if (acc) setCache(`quote-reasoning-${lang}`, acc);
      } catch {
        /* ignore */
      }
    })();

    try {
      const { value: data, cached } = await fetchWithCache<Grading & { error?: string }>(
        `quote-grade-${lang}`,
        async () => {
          const res = await fetch("/api/grade-storefront", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          });
          return res.json();
        }
      );
      if (data.error) throw new Error(data.error);
      setSource(cached ? "cache" : "live");
      setGrading({
        score: data.overall_score,
        summary: data.summary,
        factors: data.factors.map((f, i) => ({
          id: `f${i}`,
          iconKey: f.icon || "other",
          label: f.name,
          status: f.status,
          detail: f.detail,
          premiumDelta: f.premium_delta,
        })),
      });
      setPhase("done");
      hasRunRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
      setPhase("idle");
    }
  };

  // Auto re-run when language changes IF the user has already run once.
  // Cache-first means subsequent re-runs are nearly instant.
  useEffect(() => {
    if (hasRunRef.current) {
      void run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const baseline = 5100;
  const adjusted = grading ? baseline + grading.factors.reduce((a, f) => a + f.premiumDelta, 0) : null;

  return (
    <div>
      <SceneHeader
        kicker={source ? `Photo Quote · ${source === "cache" ? "from cache" : "live"}` : "Photo Quote"}
        title="Quote a storefront in 90 seconds."
        sub="AI underwriter narrates the site walk while a structured grade lands."
        action={
          <button
            onClick={run}
            disabled={phase === "loading"}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#050810] glow-cyan disabled:opacity-50"
          >
            {phase === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {phase === "done" ? "Re-grade" : "Grade Oakland Bagels"}
          </button>
        }
      />

      {error && <ErrorPanel msg={error} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Score card */}
        <div className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-wider text-cyan-300">Insurance Readiness Score</div>
          <div className="mt-2 flex items-end gap-2">
            <div className="text-6xl font-semibold gradient-text">
              {grading ? grading.score : "—"}
            </div>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
            <motion.div
              animate={{ width: grading ? `${grading.score}%` : "0%" }}
              transition={{ duration: 0.6 }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
            />
          </div>
          {grading && (
            <div className="mt-4 rounded-lg border border-white/5 bg-white/[0.02] p-3 text-xs text-white/70">
              {grading.summary}
            </div>
          )}
        </div>

        {/* Premium card */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
          <div className="text-xs uppercase tracking-wider text-white/50">Annual premium</div>
          <div className="mt-2 text-4xl font-semibold">
            {adjusted !== null ? fmt(adjusted) : "—"}
          </div>
          {adjusted !== null && adjusted < baseline && (
            <div className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-300">
              <TrendingDown className="h-3 w-3" /> {fmt(baseline - adjusted)} saved
            </div>
          )}
          <div className="mt-1 text-xs text-white/40">vs. unmitigated baseline {fmt(baseline)}</div>
        </div>

        {/* Bind */}
        <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 p-6">
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <ShieldCheck className="h-4 w-4" /> Ready to bind
          </div>
          <div className="mt-2 text-sm text-white/85">
            {grading
              ? "You qualify for District Cover's GL + property bundle. Bind in 1 click."
              : "Click Grade above to start."}
          </div>
          <button
            disabled={!grading}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#050810] disabled:opacity-30"
          >
            Bind policy <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Streaming reasoning panel */}
      {reasoning && (
        <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.04] p-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Underwriter notes · streaming
            </div>
            <div className="flex items-center gap-3 text-[10px] text-white/50">
              {phase === "done" && <SpeakButton text={reasoning} lang={lang} label="Hear it read" />}
              {phase === "loading" ? (
                <span className="flex items-center gap-1 text-cyan-200">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  </span>
                  thinking…
                </span>
              ) : (
                <span className="text-emerald-300">complete</span>
              )}
            </div>
          </div>
          <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-white/85">
            {reasoning}
            {phase === "loading" && (
              <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-cyan-300 align-middle" />
            )}
          </div>
        </div>
      )}

      {/* Factor breakdown */}
      {grading && (
        <div className="mt-6">
          <div className="mb-3 text-sm font-medium">What raised or lowered your premium</div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {grading.factors.map((f) => {
              const Icon = ICONS[f.iconKey] ?? AlertCircle;
              return (
                <div
                  key={f.id}
                  className={`rounded-xl border p-4 ${
                    f.status === "good"
                      ? "border-emerald-400/20 bg-emerald-500/[0.04]"
                      : f.status === "warn"
                      ? "border-amber-400/20 bg-amber-500/[0.04]"
                      : "border-rose-400/20 bg-rose-500/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${f.status === "good" ? "text-emerald-300" : f.status === "warn" ? "text-amber-300" : "text-rose-300"}`} />
                      <span className="text-sm font-medium">{f.label}</span>
                    </div>
                    <span className={`text-sm font-semibold ${f.premiumDelta < 0 ? "text-emerald-300" : "text-rose-300"}`}>
                      {f.premiumDelta < 0 ? `−$${Math.abs(f.premiumDelta)}` : `+$${f.premiumDelta}`}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-white/60">{f.detail}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// SCENE: What-if Simulator

function SimulateScene({ lang, fmt }: { lang: Lang; fmt: (n: number) => string }) {
  const [active, setActive] = useState<string | null>(null);
  const [sim, setSim] = useState<Sim | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Re-run with the active peril when language changes
  useEffect(() => {
    if (active) {
      const p = PERILS.find((x) => x.id === active);
      if (p) void run(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const run = async (peril: typeof PERILS[number]) => {
    setActive(peril.id);
    setSim(null);
    setError(null);
    setLoading(true);
    try {
      const { value: data } = await fetchWithCache<Sim & { error?: string }>(
        `simulate-${peril.id}-${lang}`,
        async () => {
          const res = await fetch("/api/simulate", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ peril: peril.label, business: "Oakland Bagels", lang }),
          });
          return res.json();
        }
      );
      if (data.error) throw new Error(data.error);
      setSim(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  const coveragePct = sim ? Math.round((sim.total_paid / sim.total_estimated_loss) * 100) : 0;

  return (
    <div>
      <SceneHeader
        kicker="What-if simulator"
        title="What if it actually happens?"
        sub="Pick a peril. We simulate the claim, check it against your policy, show the gap."
      />

      {/* Peril picker */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3">
        {PERILS.map((p) => (
          <button
            key={p.id}
            onClick={() => run(p)}
            disabled={loading}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm transition disabled:opacity-50 ${
              active === p.id
                ? "border-cyan-400/40 bg-cyan-500/[0.06]"
                : "border-white/10 bg-white/[0.02] hover:border-cyan-400/30 hover:bg-white/[0.04]"
            }`}
          >
            <p.icon className="h-4 w-4 flex-none text-amber-300" />
            <span className="flex-1">{p.label}</span>
            {loading && active === p.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          </button>
        ))}
      </div>

      {error && <ErrorPanel msg={error} />}

      {sim && (
        <div className="space-y-6">
          {/* Headline */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs uppercase tracking-[0.18em] text-amber-300">{sim.peril}</div>
              <SpeakButton text={`${sim.scenario_title}. ${sim.narrative}`} lang={lang} label="Hear scenario" />
            </div>
            <h3 className="mt-2 text-2xl font-semibold">{sim.scenario_title}</h3>
            <p className="mt-3 text-white/70">{sim.narrative}</p>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
              <Stat label="Total loss" value={fmt(sim.total_estimated_loss)} />
              <Stat label="Paid by policy" value={fmt(sim.total_paid)} accent="emerald" />
              <Stat label="Out-of-pocket gap" value={fmt(sim.total_gap)} accent="rose" />
            </div>

            <div className="mt-4">
              <div className="flex justify-between text-xs text-white/50">
                <span>Coverage</span>
                <span>{coveragePct}% paid · {100 - coveragePct}% gap</span>
              </div>
              <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-white/5">
                <motion.div className="bg-gradient-to-r from-emerald-400 to-cyan-400" initial={{ width: 0 }} animate={{ width: `${coveragePct}%` }} transition={{ duration: 0.8 }} />
                <motion.div className="bg-gradient-to-r from-rose-500 to-rose-400" initial={{ width: 0 }} animate={{ width: `${100 - coveragePct}%` }} transition={{ duration: 0.8, delay: 0.3 }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Timeline */}
            <div className="glass rounded-2xl p-6 lg:col-span-3">
              <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                <Clock className="h-4 w-4 text-cyan-300" /> Hour-by-hour
              </div>
              <div className="space-y-3 pl-4">
                {sim.timeline.map((s, i) => (
                  <div key={i} className="text-xs">
                    <div className="text-[10px] uppercase tracking-wider text-white/40">{s.hour_offset}</div>
                    <div className="text-sm font-medium">{s.title}</div>
                    <div className="text-xs text-white/55">{s.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Coverage breakdown */}
            <div className="glass rounded-2xl lg:col-span-2">
              <div className="border-b border-white/5 p-4 text-sm font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-cyan-300" /> Coverage breakdown
              </div>
              <div className="divide-y divide-white/5">
                {sim.coverage_breakdown.map((c, i) => (
                  <div key={i} className={`p-3 ${c.in_policy ? "bg-emerald-500/[0.03]" : "bg-rose-500/[0.03]"}`}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2">
                        {c.in_policy ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <X className="h-3.5 w-3.5 text-rose-300" />}
                        <span>{c.name}</span>
                      </div>
                      <span className="font-semibold text-white/70">{fmt(c.estimated_loss)}</span>
                    </div>
                    {c.gap > 0 && <div className="mt-1 pl-5 text-[10px] text-rose-300">gap: {fmt(c.gap)}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recommendation */}
          <div className="rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 p-6">
            <div className="flex items-center gap-2 text-xs text-cyan-300">
              <Sparkles className="h-4 w-4" /> One rider closes the gap
            </div>
            <h4 className="mt-2 text-xl font-semibold">{sim.recommendation.action}</h4>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <Stat label="Rider" value={sim.recommendation.rider} />
              <Stat label="Monthly cost" value={`$${sim.recommendation.cost_per_month}/mo`} />
              <Stat label="Closes" value={fmt(sim.recommendation.closes_gap)} accent="emerald" />
            </div>
            <button className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#050810]">
              <ShieldPlus className="h-4 w-4" /> Add this rider
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// SCENE: Cascade (concentration risk)

function CascadeScene({ lang: _lang, fmt }: { lang: Lang; fmt: (n: number) => string }) {
  const [active, setActive] = useState<string | null>(null);
  const [cascade, setCascade] = useState<Cascade | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (p: typeof CASCADE_PERILS[number]) => {
    setActive(p.id);
    setCascade(null);
    setError(null);
    setLoading(true);

    // Use cached ontology nodes if available so the cascade lights up real graph IDs.
    // Falls back to a small synthetic seed list of Oakland policies grouped by neighborhood.
    type OntologyNode = { id: string; type: string; label: string; meta?: Record<string, unknown> };
    let ontologyNodes: OntologyNode[] = [];
    const cachedOntology = getCache<{ nodes: OntologyNode[] }>("ontology");
    if (cachedOntology?.nodes?.length) {
      ontologyNodes = cachedOntology.nodes;
    } else {
      // Realistic seed so the LLM has anchors to attach impact to.
      ontologyNodes = [
        { id: "n_temescal", type: "neighborhood", label: "Temescal" },
        { id: "n_uptown", type: "neighborhood", label: "Uptown Oakland" },
        { id: "n_old_oak", type: "neighborhood", label: "Old Oakland" },
        { id: "n_jack_london", type: "neighborhood", label: "Jack London Square" },
        { id: "n_lake_merritt", type: "neighborhood", label: "Lake Merritt" },
        { id: "p_telegraph_24", type: "policy", label: "Oakland Bagels", meta: { premium: 3840, address: "2348 Telegraph Ave", industry: "Bakery" } },
        { id: "p_telegraph_42", type: "policy", label: "Sante Adairius Arbor", meta: { premium: 5800, address: "4220 Telegraph Ave", industry: "Bar" } },
        { id: "p_telegraph_49", type: "policy", label: "Off the Hook Seafood", meta: { premium: 6200, address: "Telegraph & 49th", industry: "Restaurant" } },
        { id: "p_broadway_14", type: "policy", label: "Delah Coffee", meta: { premium: 3100, address: "Broadway & 14th", industry: "Cafe" } },
        { id: "p_grand_5", type: "policy", label: "Lakeshore Eats", meta: { premium: 4400, address: "Grand & 5th", industry: "Restaurant" } },
        { id: "p_franklin_12", type: "policy", label: "Uptown Hair Co", meta: { premium: 2400, address: "Franklin & 12th", industry: "Salon" } },
        { id: "p_webster_8", type: "policy", label: "Jack London Bakery", meta: { premium: 3300, address: "Webster & 8th", industry: "Bakery" } },
        { id: "p_harrison_19", type: "policy", label: "Lake Merritt Yoga", meta: { premium: 4100, address: "Harrison & 19th", industry: "Fitness" } },
      ];
    }

    try {
      const { value: data } = await fetchWithCache<Cascade & { error?: string }>(
        `cascade-${p.id}`,
        async () => {
          const res = await fetch("/api/concentration", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              peril: p.peril,
              location: p.location,
              ontology: { nodes: ontologyNodes },
            }),
          });
          return res.json();
        }
      );
      if (data.error) throw new Error(data.error);
      // Schema sanity-check: if the LLM produced a malformed shape, force a fresh call.
      const malformed =
        !data.reinsurance ||
        typeof data.reinsurance.net_to_district_cover !== "number" ||
        !Array.isArray(data.affected_nodes) ||
        data.affected_nodes.length === 0 ||
        !Array.isArray(data.timeline);
      if (malformed) {
        // Cache returned garbage — purge and refetch live.
        const { value: fresh } = await fetchWithCache<Cascade & { error?: string }>(
          `cascade-${p.id}`,
          async () => {
            const res = await fetch("/api/concentration", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                peril: p.peril,
                location: p.location,
                ontology: { nodes: ontologyNodes },
              }),
            });
            return res.json();
          },
          { forceFresh: true }
        );
        if (fresh.error) throw new Error(fresh.error);
        setCascade(fresh);
      } else {
        setCascade(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <SceneHeader
        kicker="Concentration cascade"
        title="What if it hits the whole block?"
        sub="Pick a peril + location. The book lights up. See full reinsurance treaty math."
        action={
          <Link href="/ontology" className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70 hover:bg-white/5">
            Open full ontology graph →
          </Link>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-2">
        {CASCADE_PERILS.map((p) => (
          <button
            key={p.id}
            onClick={() => run(p)}
            disabled={loading}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm transition disabled:opacity-50 ${
              active === p.id
                ? "border-rose-400/40 bg-rose-500/[0.06]"
                : "border-white/10 bg-white/[0.02] hover:border-amber-400/30 hover:bg-white/[0.04]"
            }`}
          >
            <Flame className="h-4 w-4 flex-none text-amber-300" />
            <span className="flex-1">{p.label}</span>
            {loading && active === p.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          </button>
        ))}
      </div>

      {error && <ErrorPanel msg={error} />}

      {cascade && (
        <div className="space-y-6">
          <div className="glass rounded-2xl p-6">
            <div className="text-xs uppercase tracking-[0.18em] text-rose-300">{cascade.peril} · {cascade.location}</div>
            <p className="mt-2 text-white/85">{cascade.narrative}</p>
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
              <Stat label="Gross exposure" value={fmt(cascade.total_gross_exposure)} accent="rose" />
              <Stat label="Net to District Cover" value={fmt(cascade.reinsurance.net_to_district_cover)} accent="emerald" />
              <Stat
                label="Triggers"
                value={`${cascade.reinsurance.treaty_triggered ? "treaty" : "—"} ${cascade.reinsurance.cat_bond_triggered ? "· cat bond" : ""}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Reinsurance layers */}
            <div className="glass rounded-2xl p-6">
              <div className="mb-3 text-sm font-medium">Reinsurance cession layers</div>
              <div className="space-y-2 text-xs">
                <Layer
                  name={cascade.reinsurance.retention_layer.name}
                  absorbed={cascade.reinsurance.retention_layer.absorbed}
                  limit={cascade.reinsurance.retention_layer.limit}
                  reinsurer="District Cover"
                  fmt={fmt}
                />
                {cascade.reinsurance.cession_layers.map((c, i) => (
                  <Layer key={i} name={c.name} absorbed={c.absorbed} limit={c.limit} reinsurer={c.reinsurer} fmt={fmt} />
                ))}
              </div>
            </div>

            {/* Timeline */}
            <div className="glass rounded-2xl p-6">
              <div className="mb-3 text-sm font-medium">Cascade timeline</div>
              <div className="space-y-1.5 text-xs">
                {cascade.timeline.map((t, i) => (
                  <div key={i} className="flex items-baseline gap-2">
                    <span className="w-12 flex-none font-mono text-white/40">{t.offset}</span>
                    <span className="flex-1 text-white/75">{t.event}</span>
                    <span className="text-rose-300">{fmt(t.cumulative_loss)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.05] p-4 text-sm">
            <div className="flex items-center gap-2 text-xs text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" /> Recommendation
            </div>
            <div className="mt-1 text-white/85">{cascade.recommendation}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function Layer({ name, absorbed, limit, reinsurer, fmt }: { name: string; absorbed: number; limit: number; reinsurer: string; fmt: (n: number) => string }) {
  const pct = Math.min(100, Math.round((absorbed / Math.max(limit, 1)) * 100));
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <div className="flex items-center justify-between">
        <span className="text-white/85">{name}</span>
        <span className="text-cyan-300">{reinsurer}</span>
      </div>
      <div className="mt-1 flex items-center justify-between text-[10px] text-white/55">
        <span>{fmt(absorbed)} / {fmt(limit)}</span>
        <span>{pct}%</span>
      </div>
      <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// SCENE: Portfolio (MGA command room)

function PortfolioScene({ fmt }: { fmt: (n: number) => string }) {
  const [data, setData] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { value: d } = await fetchWithCache<Portfolio & { error?: string }>(
        "portfolio",
        async () => {
          const res = await fetch("/api/portfolio", { method: "POST" });
          return res.json();
        }
      );
      if (d.error) throw new Error(d.error);
      setData(d);
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <SceneHeader
        kicker="MGA command room"
        title="Book of business — live."
        sub="Every policy, every bind, every score change. Fresh LLM each open."
        action={
          <div className="flex items-center gap-2">
            <Link href="/portfolio" className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70 hover:bg-white/5">
              Full portfolio →
            </Link>
            <button onClick={load} disabled={loading} className="flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/[0.06] px-3 py-1.5 text-xs text-cyan-200 disabled:opacity-50">
              {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCcw className="h-3 w-3" />}
              Refresh
            </button>
          </div>
        }
      />

      {error && <ErrorPanel msg={error} />}

      {!data && loading && <LoadingPanel msg="Streaming book of business…" />}

      {data && (
        <>
          {/* KPI strip */}
          <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Kpi label="GWP YTD" value={fmt(data.gwp_ytd)} />
            <Kpi label="Policies in force" value={data.policies_in_force.toLocaleString()} />
            <Kpi label="Loss ratio" value={`${data.loss_ratio_pct.toFixed(1)}%`} accent={data.loss_ratio_pct < 50 ? "emerald" : "rose"} />
            <Kpi label="Avg readiness" value={`${data.avg_readiness}/100`} />
          </div>

          {/* Top risks */}
          <div className="glass overflow-hidden rounded-2xl">
            <div className="border-b border-white/5 p-4 text-sm font-medium flex items-center gap-2">
              <Building className="h-4 w-4 text-amber-300" /> Top risks · review queue
            </div>
            <div className="divide-y divide-white/5">
              {data.top_risks.slice(0, 6).map((r) => (
                <div key={r.business} className="grid grid-cols-12 items-center gap-3 px-4 py-3 text-sm">
                  <div className="col-span-4">
                    <div className="font-medium">{r.business}</div>
                    <div className="text-xs text-white/50">{r.industry} · {r.neighborhood}</div>
                  </div>
                  <div className={`col-span-2 text-base font-semibold ${r.score < 50 ? "text-rose-300" : r.score < 65 ? "text-amber-300" : "text-emerald-300"}`}>{r.score}</div>
                  <div className="col-span-2 text-right text-xs text-white/70">${r.premium.toLocaleString()}/yr</div>
                  <div className="col-span-4 truncate text-xs text-amber-200">{r.flag}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// SCENE: Plan

function PlanScene({ lang }: { lang: Lang }) {
  type Step = { id: string; title: string; detail: string; saving: number; effort: "low" | "med" | "high"; category: string };
  const [steps, setSteps] = useState<Step[]>([]);
  const [recommendation, setRec] = useState("");
  const [done, setDone] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const { value: d } = await fetchWithCache<{ steps: Step[]; recommendation: string; error?: string }>(
        `plan-${lang}`,
        async () => {
          const res = await fetch("/api/action-plan", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              business_name: "Oakland Bagels",
              business_type: "Class A retail · bagel shop",
              address: "2348 Telegraph Ave",
              current_score: 78,
              flagged_factors: ["Sidewalk slip risk", "Egress signage non-illuminated"],
              lang,
            }),
          });
          return res.json();
        }
      );
      if (d.error) throw new Error(d.error);
      setSteps(d.steps);
      setRec(d.recommendation);
      setDone(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const total = steps.reduce((a, s) => a + (done.has(s.id) ? s.saving : 0), 0);
  const potential = steps.reduce((a, s) => a + s.saving, 0);

  const stepCount = steps.length || "—";

  return (
    <div>
      <SceneHeader
        kicker="Action plan"
        title={`${stepCount} steps. Lower your next renewal.`}
        sub="Underwriting is annual — at renewal, your premium re-rates against everything you've completed. Each step is verified by AI re-scan or doc upload."
        action={
          <button onClick={load} disabled={loading} className="flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/[0.06] px-3 py-1.5 text-xs text-cyan-200 disabled:opacity-50">
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCcw className="h-3 w-3" />}
            Regenerate
          </button>
        }
      />

      {error && <ErrorPanel msg={error} />}

      <div className="glass mb-4 grid grid-cols-1 gap-3 rounded-2xl p-5 md:grid-cols-3">
        <div>
          <div className="text-xs text-white/50">Steps complete</div>
          <div className="mt-1 text-2xl font-semibold">{done.size} <span className="text-white/30 text-sm">/ {steps.length}</span></div>
        </div>
        <div>
          <div className="text-xs text-white/50">Locked in for next renewal</div>
          <div className="mt-1 text-2xl font-semibold gradient-text">${total}<span className="text-base text-white/40">/yr</span></div>
          <div className="mt-0.5 text-[10px] text-white/40">savings applied at policy renewal</div>
        </div>
        <div>
          <div className="text-xs text-white/50">Unlocked if you complete all</div>
          <div className="mt-1 text-2xl font-semibold gradient-text">${potential}<span className="text-base text-white/40">/yr</span></div>
          <div className="mt-0.5 text-[10px] text-white/40">total annual premium reduction</div>
        </div>
      </div>

      {!loading && steps.length === 0 && <LoadingPanel msg="Loading…" />}

      <div className="space-y-2">
        {steps.map((s) => {
          const isDone = done.has(s.id);
          return (
            <div key={s.id} className={`flex items-center gap-3 rounded-xl border p-3 ${isDone ? "border-emerald-400/30 bg-emerald-500/[0.04]" : "border-white/5 bg-white/[0.02]"}`}>
              <button
                onClick={() => setDone((d) => { const n = new Set(d); n.has(s.id) ? n.delete(s.id) : n.add(s.id); return n; })}
                className={`flex h-7 w-7 flex-none items-center justify-center rounded-full border ${isDone ? "border-emerald-400 bg-emerald-400 text-[#050810]" : "border-white/20"}`}
              >
                {isDone && <Check className="h-3.5 w-3.5" />}
              </button>
              <div className="flex-1">
                <div className={`text-sm font-medium ${isDone ? "text-white/60 line-through" : ""}`}>{s.title}</div>
                <div className="text-xs text-white/55">{s.detail}</div>
              </div>
              <div className={`text-sm font-semibold ${isDone ? "text-emerald-300" : "text-white/80"}`}>−${s.saving}/yr</div>
            </div>
          );
        })}
      </div>

      {recommendation && (
        <div className="mt-6 rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.05] p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" /> Start here
            </div>
            <SpeakButton text={recommendation} lang={lang} label="Hear it" />
          </div>
          <div className="mt-2 text-sm">{recommendation}</div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// SCENE: Broker packet (simplified)

function BrokerScene() {
  return (
    <div>
      <SceneHeader
        kicker="Underwriting packet"
        title="One page. Everything an underwriter wants."
        sub="Auto-generated, continuously updated, Lloyd's-syndicate-ready format."
        action={
          <Link href="/broker" className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70 hover:bg-white/5">
            Full packet →
          </Link>
        }
      />

      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-cyan-500/10 to-emerald-500/5 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400">
              <ShieldCheck className="h-5 w-5 text-[#050810]" />
            </div>
            <div>
              <div className="text-base font-semibold">Underwriting Risk Profile</div>
              <div className="text-xs text-white/50">For District Cover · Apr 25, 2026</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/50">Submission ID</div>
            <div className="font-mono text-xs">DRX-OAK-2026-0412</div>
          </div>
        </div>

        <div className="grid grid-cols-12 divide-x divide-white/5 p-6">
          <div className="col-span-7 pr-6">
            <div className="text-xs uppercase tracking-wider text-white/40">Insured</div>
            <div className="mt-1 text-xl font-semibold">Oakland Bagels LLC</div>
            <div className="mt-1 text-sm text-white/70">2348 Telegraph Ave, Oakland CA 94612 · Class A retail · 1,420 sq ft</div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <Tile l="Annual revenue" v="$680,000" />
              <Tile l="Employees" v="7 FT · 4 PT" />
              <Tile l="Years in op" v="6.5" />
              <Tile l="Loss history" v="0 / 5y" />
            </div>
          </div>
          <div className="col-span-5 pl-6">
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.06] p-4">
              <div className="text-xs uppercase tracking-wider text-cyan-300">Readiness Score</div>
              <div className="mt-1 text-4xl font-semibold gradient-text">78</div>
              <div className="mt-3 text-xs text-white/60">Indicated annual premium</div>
              <div className="text-xl font-semibold">$3,840</div>
              <div className="text-[10px] text-emerald-300">−24.7% vs unmitigated</div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 bg-black/20 px-6 py-3 text-[10px] text-white/40">
          Generated by District Risk · Continuous · Cryptographic evidence chain available
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Helpers

function SceneHeader({ kicker, title, sub, action }: { kicker: string; title: string; sub: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-white/40">{kicker}</div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-white/60">{sub}</p>
      </div>
      {action}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: "emerald" | "rose" }) {
  return (
    <div className={`rounded-xl border p-4 ${
      accent === "emerald" ? "border-emerald-400/20 bg-emerald-500/[0.06]" :
      accent === "rose" ? "border-rose-400/20 bg-rose-500/[0.06]" :
      "border-white/5 bg-white/[0.02]"
    }`}>
      <div className={`text-xs ${accent === "emerald" ? "text-emerald-300" : accent === "rose" ? "text-rose-300" : "text-white/55"}`}>{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${
        accent === "emerald" ? "text-emerald-300" : accent === "rose" ? "text-rose-300" : ""
      }`}>{value}</div>
    </div>
  );
}

function Kpi({ label, value, accent }: { label: string; value: string; accent?: "emerald" | "rose" }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-gradient-to-br from-cyan-400/15 to-transparent p-4">
      <div className="text-xs text-white/55">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${
        accent === "emerald" ? "text-emerald-300" : accent === "rose" ? "text-rose-300" : ""
      }`}>{value}</div>
    </div>
  );
}

function Tile({ l, v }: { l: string; v: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
      <div className="text-[10px] uppercase tracking-wider text-white/40">{l}</div>
      <div className="mt-0.5 text-base font-semibold">{v}</div>
    </div>
  );
}

function ErrorPanel({ msg }: { msg: string }) {
  return (
    <div className="mb-4 flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-4 text-sm text-rose-200">
      <AlertCircle className="h-4 w-4" />
      {msg}
    </div>
  );
}

function LoadingPanel({ msg }: { msg: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-8 text-white/55">
      <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
      {msg}
    </div>
  );
}
