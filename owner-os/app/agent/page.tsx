"use client";
import { Shell } from "@/components/shell";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  ShoppingCart,
  MessageSquare,
  Calendar,
  Megaphone,
  Star,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

type Action = {
  id: string;
  ts: string;
  category: "Inventory" | "Retention" | "Marketing" | "Scheduling" | "Reputation" | "Finance";
  title: string;
  detail: string;
  outcome: string;
  approved: boolean;
};

const iconFor = (c: Action["category"]) =>
  ({
    Inventory: ShoppingCart,
    Retention: MessageSquare,
    Marketing: Megaphone,
    Scheduling: Calendar,
    Reputation: Star,
    Finance: DollarSign,
  }[c]);

const THOUGHTS = [
  "Reading inventory deltas from Square POS…",
  "Checking weather forecast vs class fill correlation…",
  "Scoring members on churn risk…",
  "Drafting retention texts in Natalia's voice…",
  "Reviewing yesterday's IG performance…",
  "Sourcing reorder quotes from vendors…",
  "Categorizing this week's expenses in QuickBooks…",
  "Watching for waitlist conversion opportunities…",
];

export default function AgentPage() {
  const [actions, setActions] = useState<Action[]>([]);
  const [thought, setThought] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const tickingRef = useRef(false);

  const tick = async () => {
    if (tickingRef.current) return;
    tickingRef.current = true;
    try {
      const recentCategories = actions.slice(0, 4).map((a) => a.category);
      const res = await fetch("/api/agent-tick", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ recentCategories }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `agent error ${res.status}`);
      }
      const action = (await res.json()) as Action;
      setActions((a) => [action, ...a].slice(0, 14));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "agent error");
    } finally {
      tickingRef.current = false;
      setLoading(false);
    }
  };

  // Initial load: fire 4 ticks fast so the feed looks alive
  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (let i = 0; i < 4 && !cancelled; i++) {
        await tick();
        await new Promise((r) => setTimeout(r, 400));
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Then every 12 seconds
  useEffect(() => {
    const id = setInterval(tick, 12000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rotate thinking copy
  useEffect(() => {
    const id = setInterval(() => setThought((t) => (t + 1) % THOUGHTS.length), 2400);
    return () => clearInterval(id);
  }, []);

  const approvedCount = actions.filter((a) => a.approved).length;

  return (
    <Shell>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-white/40">Agent · live</div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Real autonomous actions.{" "}
            <span className="gradient-text">Streaming from the model.</span>
          </h1>
          <p className="mt-2 text-white/60">Every entry below is a fresh LLM call against IonRouter. New action every 12 seconds.</p>
        </div>
        <button
          onClick={tick}
          disabled={tickingRef.current}
          className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/80 hover:bg-white/[0.08] disabled:opacity-50"
        >
          {tickingRef.current ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bot className="h-4 w-4" />}
          Trigger one now
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/[0.08] p-4 text-sm text-rose-200">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Brain */}
        <div className="glass relative overflow-hidden rounded-2xl p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Bot className="h-4 w-4 text-lime-300" />
              <span className="font-medium">Agent state</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-lime-300/10 px-2 py-0.5 text-[10px] text-lime-300">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lime-400" />
              </span>
              ACTIVE
            </div>
          </div>

          <div className="relative mx-auto my-8 flex h-56 w-56 items-center justify-center">
            <div className="pulse-ring absolute h-full w-full rounded-full text-pink-400" />
            <div className="absolute h-full w-full rounded-full bg-gradient-to-br from-pink-500/30 to-lime-300/20 blur-2xl" />
            <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 glow-pink">
              <Bot className="h-12 w-12 text-white" />
            </div>
          </div>

          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="mb-2 text-xs uppercase tracking-wider text-white/40">currently thinking</div>
            <AnimatePresence mode="wait">
              <motion.div
                key={thought}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.3 }}
                className="text-sm text-white/80"
              >
                {THOUGHTS[thought]}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { l: "Streamed", v: String(actions.length) },
              { l: "Approved", v: String(approvedCount) },
              { l: "Source", v: "Qwen3.5" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <div className="text-xs text-white/50">{s.l}</div>
                <div className="text-lg font-semibold gradient-text">{s.v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Stream */}
        <div className="glass rounded-2xl p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm font-medium">Live activity stream</div>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">
              {actions.length} entries · refreshing every 12s
            </span>
          </div>

          <div className="relative">
            <div className="absolute left-[15px] top-2 bottom-2 w-px bg-gradient-to-b from-pink-500/40 via-white/10 to-transparent" />
            <div className="space-y-3 min-h-[400px]">
              {loading && actions.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-white/50">
                  <Loader2 className="h-5 w-5 animate-spin text-pink-300" />
                  Calling the agent for its first action…
                </div>
              )}
              <AnimatePresence initial={false}>
                {actions.map((a) => {
                  const Icon = iconFor(a.category);
                  return (
                    <motion.div
                      key={a.id}
                      layout
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="relative flex gap-4 rounded-xl border border-white/5 bg-white/[0.02] p-4"
                    >
                      <div className="relative z-10 flex h-8 w-8 flex-none items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 ring-4 ring-[#0a0a0f]">
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{a.title}</span>
                          <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">{a.category}</span>
                        </div>
                        <div className="mt-1 text-xs text-white/50">{a.detail}</div>
                        <div className="mt-2 inline-flex items-center gap-1 text-xs">
                          {a.approved ? (
                            <>
                              <CheckCircle2 className="h-3 w-3 text-lime-300" />
                              <span className="text-lime-300">{a.outcome}</span>
                            </>
                          ) : (
                            <span className="text-amber-300">{a.outcome}</span>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-white/40">{a.ts}</div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
