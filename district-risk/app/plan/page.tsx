"use client";
import { Shell } from "@/components/shell";
import { LanguageToggle } from "@/components/language-toggle";
import { SpeakButton } from "@/components/speak-button";
import { useLang } from "@/lib/lang-context";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ListChecks,
  TrendingDown,
  Sparkles,
  Lock,
  Camera,
  FileText,
  Loader2,
  AlertCircle,
  RefreshCcw,
} from "lucide-react";

type Step = {
  id: string;
  title: string;
  detail: string;
  saving: number;
  effort: "low" | "med" | "high";
  category: "Property" | "Operations" | "Documentation";
};

const catIcon = {
  Property: Camera,
  Operations: Lock,
  Documentation: FileText,
} as const;

export default function PlanPage() {
  const [steps, setSteps] = useState<Step[]>([]);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [recommendation, setRecommendation] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<string>("");
  const { lang, setLang } = useLang();

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/action-plan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          business_name: "Oakland Bagels",
          business_type: "Class A retail · bagel shop · 1,420 sqft",
          address: "2348 Telegraph Ave, Oakland CA 94612",
          current_score: 78,
          flagged_factors: ["Sidewalk slip risk (curb tile damage)", "Egress signage non-illuminated"],
          lang,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `error ${res.status}`);
      }
      const data = (await res.json()) as {
        steps: Step[];
        recommendation: string;
        model?: string;
      };
      setSteps(data.steps);
      setRecommendation(data.recommendation);
      setModel(data.model ?? "");
      setDone(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : "failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const toggle = (id: string) => {
    setDone((d) => {
      const next = new Set(d);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const total = steps.reduce((acc, s) => acc + (done.has(s.id) ? s.saving : 0), 0);
  const potential = steps.reduce((acc, s) => acc + s.saving, 0);
  const doneCount = done.size;

  return (
    <Shell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
            <span>Action Plan</span>
            {model && (
              <span className="rounded-full border border-cyan-400/30 bg-cyan-400/[0.06] px-2 py-0.5 text-[10px] normal-case tracking-normal text-cyan-200">
                live · {model}
              </span>
            )}
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            {steps.length || "—"} steps. <span className="gradient-text">Lower your next renewal.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-white/60">
            Underwriting is annual — at renewal, your premium re-rates against everything you&apos;ve completed. Each item is verified by AI re-scan or doc upload.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <LanguageToggle value={lang} onChange={setLang} disabled={loading} />
          <button
            onClick={generate}
            disabled={loading}
            className="flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/[0.06] px-4 py-2 text-sm text-cyan-200 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
            Regenerate plan
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-4 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      <div className="glass mb-6 grid grid-cols-1 gap-4 rounded-2xl p-6 md:grid-cols-3">
        <div>
          <div className="text-xs text-white/50">Steps complete</div>
          <div className="mt-1 text-3xl font-semibold">
            {doneCount} <span className="text-white/30 text-xl">/ {steps.length || 0}</span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
            <motion.div
              animate={{ width: steps.length ? `${(doneCount / steps.length) * 100}%` : "0%" }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
            />
          </div>
        </div>
        <div>
          <div className="text-xs text-white/50">Locked in for next renewal</div>
          <div className="mt-1 text-3xl font-semibold gradient-text">${total}<span className="text-xl text-white/40">/yr</span></div>
          <div className="mt-1 text-xs text-emerald-300">applied at annual renewal</div>
        </div>
        <div>
          <div className="text-xs text-white/50">Unlocked if you complete all</div>
          <div className="mt-1 text-3xl font-semibold gradient-text">${potential}<span className="text-xl text-white/40">/yr</span></div>
          {potential > 0 && (
            <div className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-300">
              <TrendingDown className="h-3 w-3" /> ~{Math.round((potential / 5100) * 100)}% off annual premium
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {loading && steps.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.02] py-16 text-sm text-white/50">
            <Loader2 className="h-6 w-6 animate-spin text-cyan-300" />
            Generating action plan from the live business profile…
          </div>
        ) : (
          steps.map((s, i) => {
            const Icon = catIcon[s.category] ?? FileText;
            const isDone = done.has(s.id);
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`flex items-center gap-4 rounded-2xl border p-4 transition ${
                  isDone
                    ? "border-emerald-400/30 bg-emerald-500/[0.04]"
                    : "border-white/5 bg-white/[0.02]"
                }`}
              >
                <button
                  onClick={() => toggle(s.id)}
                  className={`flex h-8 w-8 flex-none items-center justify-center rounded-full border transition ${
                    isDone ? "border-emerald-400 bg-emerald-400 text-[#050810]" : "border-white/20 hover:border-cyan-300"
                  }`}
                >
                  {isDone && <Check className="h-4 w-4" />}
                </button>

                <div className="flex flex-1 items-center gap-3">
                  <Icon className={`h-4 w-4 ${isDone ? "text-emerald-300" : "text-white/40"}`} />
                  <div>
                    <div className={`text-sm font-medium ${isDone ? "text-white/60 line-through" : ""}`}>{s.title}</div>
                    <div className="text-xs text-white/50">{s.detail}</div>
                  </div>
                </div>

                <div className="hidden gap-2 md:flex">
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">{s.category}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      s.effort === "low"
                        ? "bg-emerald-400/10 text-emerald-300"
                        : s.effort === "med"
                        ? "bg-amber-400/10 text-amber-300"
                        : "bg-rose-400/10 text-rose-300"
                    }`}
                  >
                    {s.effort} effort
                  </span>
                </div>

                <div className="text-right">
                  <div className={`text-sm font-semibold ${isDone ? "text-emerald-300" : "text-white/80"}`}>
                    −${s.saving}/yr
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {recommendation && (
        <div className="mt-8 rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.05] p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-cyan-300">
              <Sparkles className="h-4 w-4" /> AI RECOMMENDATION
            </div>
            <SpeakButton
              text={recommendation + ". " + (steps[0] ? `${steps[0].title}: ${steps[0].detail}` : "")}
              lang={lang}
              label="Hear it"
            />
          </div>
          <div className="mt-2 text-base">{recommendation}</div>
          <button className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2 text-sm font-semibold text-[#050810]">
            <ListChecks className="h-4 w-4" /> Auto-book contractor
          </button>
        </div>
      )}
    </Shell>
  );
}
