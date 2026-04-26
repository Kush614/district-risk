"use client";
import { Shell } from "@/components/shell";
import { LanguageToggle } from "@/components/language-toggle";
import { SpeakButton } from "@/components/speak-button";
import { useLang } from "@/lib/lang-context";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  Lock,
  Droplet,
  Wifi,
  Zap,
  CloudRain,
  Loader2,
  AlertCircle,
  Check,
  X,
  ShieldPlus,
  Clock,
  FileText,
  DollarSign,
  Sparkles,
} from "lucide-react";

const PERILS = [
  { id: "fire", label: "Kitchen fire at 3am", icon: Flame, color: "from-rose-500/30" },
  { id: "theft", label: "Smash-and-grab", icon: Lock, color: "from-amber-500/30" },
  { id: "slip", label: "Slip-and-fall lawsuit", icon: Droplet, color: "from-blue-500/30" },
  { id: "cyber", label: "POS data breach", icon: Wifi, color: "from-violet-500/30" },
  { id: "equipment", label: "Walk-in freezer fails", icon: Zap, color: "from-cyan-500/30" },
  { id: "storm", label: "Atmospheric river flood", icon: CloudRain, color: "from-emerald-500/30" },
] as const;

type SimulationStep = {
  hour_offset: string;
  title: string;
  detail: string;
  category: "incident" | "response" | "claim" | "payout";
};

type CoverageItem = {
  name: string;
  in_policy: boolean;
  estimated_loss: number;
  paid: number;
  gap: number;
};

type Simulation = {
  peril: string;
  scenario_title: string;
  narrative: string;
  total_estimated_loss: number;
  total_paid: number;
  total_gap: number;
  timeline: SimulationStep[];
  coverage_breakdown: CoverageItem[];
  recommendation: { action: string; rider: string; cost_per_month: number; closes_gap: number };
  model?: string;
};

export default function SimulatePage() {
  const [selected, setSelected] = useState<typeof PERILS[number] | null>(null);
  const [sim, setSim] = useState<Simulation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { lang, setLang } = useLang();

  const run = async (peril: typeof PERILS[number]) => {
    setSelected(peril);
    setSim(null);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/simulate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          peril: peril.label,
          business: "Oakland Bagels — 2348 Telegraph Ave",
          lang,
        }),
      });
      if (!res.ok) {
        const e = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(e.error ?? `error ${res.status}`);
      }
      setSim((await res.json()) as Simulation);
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  const coveragePct = sim ? Math.round((sim.total_paid / sim.total_estimated_loss) * 100) : 0;

  const catColor = (c: SimulationStep["category"]) =>
    c === "incident"
      ? "from-rose-500 to-rose-400"
      : c === "response"
      ? "from-amber-400 to-amber-300"
      : c === "claim"
      ? "from-cyan-400 to-cyan-300"
      : "from-emerald-400 to-emerald-300";

  return (
    <Shell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
            <Zap className="h-3.5 w-3.5" />
            What-if simulator
            {sim?.model && (
              <span className="ml-1 rounded-full border border-cyan-400/30 bg-cyan-400/[0.06] px-2 py-0.5 text-[10px] tracking-normal normal-case text-cyan-200">
                live · {sim.model}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            What if it actually happens? <span className="gradient-text-amber">Find out.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-white/60">
            Pick a peril. We&apos;ll simulate the claim, check it against your current policy, and show you what would and wouldn&apos;t be paid.
          </p>
        </div>
        <LanguageToggle value={lang} onChange={setLang} disabled={loading} />
      </div>

      {/* Peril picker */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {PERILS.map((p) => (
          <button
            key={p.id}
            onClick={() => run(p)}
            disabled={loading}
            className={`relative overflow-hidden rounded-2xl border p-5 text-left transition disabled:opacity-50 ${
              selected?.id === p.id
                ? "border-cyan-400/40 bg-cyan-500/[0.06]"
                : "border-white/10 bg-white/[0.02] hover:border-cyan-400/30 hover:bg-white/[0.05]"
            }`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${p.color} to-transparent opacity-50`} />
            <div className="relative flex items-center gap-3">
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-white/[0.06] ring-1 ring-white/10">
                <p.icon className="h-5 w-5 text-white" />
              </div>
              <div className="text-sm font-medium">{p.label}</div>
            </div>
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-4 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {loading && (
        <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] p-8 text-white/60">
          <Loader2 className="h-5 w-5 animate-spin text-cyan-300" />
          Simulating the claim end-to-end…
        </div>
      )}

      <AnimatePresence>
        {sim && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 space-y-6"
          >
            {/* Headline */}
            <div className="glass relative overflow-hidden rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs uppercase tracking-[0.18em] text-amber-300">{sim.peril}</div>
                <SpeakButton
                  text={`${sim.scenario_title}. ${sim.narrative} ${sim.recommendation.action}`}
                  lang={lang}
                  label="Hear the scenario"
                />
              </div>
              <h2 className="mt-2 text-2xl font-semibold">{sim.scenario_title}</h2>
              <p className="mt-3 max-w-3xl text-white/70">{sim.narrative}</p>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-5">
                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <DollarSign className="h-3.5 w-3.5" />
                    Total estimated loss
                  </div>
                  <div className="mt-1 text-3xl font-semibold">${sim.total_estimated_loss.toLocaleString()}</div>
                </div>
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.05] p-5">
                  <div className="text-xs text-emerald-300">Paid by current policy</div>
                  <div className="mt-1 text-3xl font-semibold text-emerald-300">
                    ${sim.total_paid.toLocaleString()}
                  </div>
                  <div className="mt-1 text-xs text-white/50">{coveragePct}% of total</div>
                </div>
                <div className="rounded-xl border border-rose-400/20 bg-rose-500/[0.05] p-5">
                  <div className="text-xs text-rose-300">Out-of-pocket gap</div>
                  <div className="mt-1 text-3xl font-semibold text-rose-300">
                    ${sim.total_gap.toLocaleString()}
                  </div>
                  <div className="mt-1 text-xs text-white/50">{100 - coveragePct}% uncovered</div>
                </div>
              </div>

              {/* Coverage bar */}
              <div className="mt-6">
                <div className="flex justify-between text-xs text-white/50">
                  <span>Coverage</span>
                  <span>
                    <span className="text-emerald-300">${sim.total_paid.toLocaleString()}</span> /{" "}
                    <span className="text-white/70">${sim.total_estimated_loss.toLocaleString()}</span>
                  </span>
                </div>
                <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    className="bg-gradient-to-r from-emerald-400 to-cyan-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${coveragePct}%` }}
                    transition={{ duration: 0.8 }}
                  />
                  <motion.div
                    className="bg-gradient-to-r from-rose-500 to-rose-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${100 - coveragePct}%` }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                  />
                </div>
              </div>
            </div>

            {/* Timeline + coverage */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
              {/* Timeline */}
              <div className="glass rounded-2xl p-6 lg:col-span-3">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium">
                  <Clock className="h-4 w-4 text-cyan-300" />
                  Hour-by-hour
                </div>
                <div className="relative pl-6">
                  <div className="absolute left-2 top-2 bottom-2 w-px bg-gradient-to-b from-rose-400 via-amber-300 to-emerald-400" />
                  <div className="space-y-4">
                    {sim.timeline.map((s, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.06 * i }}
                        className="relative"
                      >
                        <span
                          className={`absolute -left-[18px] top-1 inline-block h-3 w-3 rounded-full bg-gradient-to-br ${catColor(s.category)} ring-2 ring-[#050810]`}
                        />
                        <div className="text-xs uppercase tracking-wider text-white/40">{s.hour_offset}</div>
                        <div className="text-sm font-medium">{s.title}</div>
                        <div className="text-xs text-white/60">{s.detail}</div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Coverage breakdown */}
              <div className="glass overflow-hidden rounded-2xl lg:col-span-2">
                <div className="flex items-center gap-2 border-b border-white/5 p-4 text-sm font-medium">
                  <FileText className="h-4 w-4 text-cyan-300" />
                  Coverage breakdown
                </div>
                <div className="divide-y divide-white/5">
                  {sim.coverage_breakdown.map((c, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.05 * i }}
                      className={`p-4 ${c.in_policy ? "bg-emerald-500/[0.03]" : "bg-rose-500/[0.03]"}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {c.in_policy ? (
                            <Check className="h-4 w-4 text-emerald-300" />
                          ) : (
                            <X className="h-4 w-4 text-rose-300" />
                          )}
                          <span className="text-sm">{c.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-white/70">
                          ${c.estimated_loss.toLocaleString()}
                        </span>
                      </div>
                      {c.gap > 0 && (
                        <div className="mt-1 pl-6 text-xs text-rose-300">
                          gap: ${c.gap.toLocaleString()} not paid
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommendation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 p-6"
            >
              <div className="flex items-center gap-2 text-xs text-cyan-300">
                <Sparkles className="h-4 w-4" />
                If this happened, the fix is one rider away
              </div>
              <h3 className="mt-2 text-xl font-semibold">{sim.recommendation.action}</h3>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-white/5 bg-white/[0.04] p-4">
                  <div className="text-xs text-white/50">Rider</div>
                  <div className="mt-1 text-base font-semibold">{sim.recommendation.rider}</div>
                </div>
                <div className="rounded-xl border border-white/5 bg-white/[0.04] p-4">
                  <div className="text-xs text-white/50">Monthly cost</div>
                  <div className="mt-1 text-2xl font-semibold gradient-text">
                    ${sim.recommendation.cost_per_month}/mo
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4">
                  <div className="text-xs text-emerald-300">Would have closed</div>
                  <div className="mt-1 text-2xl font-semibold text-emerald-300">
                    ${sim.recommendation.closes_gap.toLocaleString()}
                  </div>
                </div>
              </div>
              <button className="mt-5 flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-2.5 text-sm font-semibold text-[#050810]">
                <ShieldPlus className="h-4 w-4" />
                Add this rider to my policy
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Shell>
  );
}
