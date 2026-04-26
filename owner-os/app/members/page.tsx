"use client";
import { Shell } from "@/components/shell";
import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, MessageSquare, Send, Sparkles, TrendingDown, Heart, Phone, Loader2, Wand2 } from "lucide-react";

type Member = {
  id: string;
  name: string;
  initials: string;
  lastVisit: string;
  daysSince: number;
  risk: "high" | "medium" | "low";
  ltv: number;
  reason: string;
  drafted: string;
};

const members: Member[] = [
  {
    id: "m1",
    name: "Priya Shah",
    initials: "PS",
    lastVisit: "23 days ago",
    daysSince: 23,
    risk: "high",
    ltv: 1840,
    reason: "Was 4×/week. Stopped after instructor change.",
    drafted: "Hey Priya — Sara's Tuesday 6am is back next week, and she asked about you. Want me to save you a spot? 💪",
  },
  {
    id: "m2",
    name: "Daniel Kim",
    initials: "DK",
    lastVisit: "16 days ago",
    daysSince: 16,
    risk: "high",
    ltv: 920,
    reason: "Class-pack expires Sunday. Hasn't booked.",
    drafted: "Hi Daniel! Your 10-pack expires Sunday — you have 4 classes left. Want me to auto-book your usual Wed 6:30pm?",
  },
  {
    id: "m3",
    name: "Hannah Liu",
    initials: "HL",
    lastVisit: "11 days ago",
    daysSince: 11,
    risk: "medium",
    ltv: 1320,
    reason: "Booking pattern shifted from 3× to 1× weekly.",
    drafted: "Hannah — saw you've been crushing the Saturday class. Want me to lock in your Sat 9:30am for the next 4 weeks?",
  },
  {
    id: "m4",
    name: "Marcus Reyes",
    initials: "MR",
    lastVisit: "9 days ago",
    daysSince: 9,
    risk: "medium",
    ltv: 480,
    reason: "New member · gap > onboarding average.",
    drafted: "Hey Marcus, glad to have you in the studio family. First 4 weeks are everything — want me to book your next 3 classes on autopilot?",
  },
];

export default function MembersPage() {
  const [selected, setSelected] = useState<Member>(members[0]);
  const [sent, setSent] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [wasFallback, setWasFallback] = useState<Record<string, boolean>>({});

  const currentDraft = drafts[selected.id] ?? selected.drafted;

  const [draftError, setDraftError] = useState<string | null>(null);

  const regenerate = async () => {
    setLoadingDraft(true);
    setDraftError(null);
    try {
      const res = await fetch("/api/draft-message", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: selected.name.split(" ")[0],
          lastVisit: selected.lastVisit,
          daysSince: selected.daysSince,
          reason: selected.reason,
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || data.error) {
        setDraftError(data.error ?? `error ${res.status}`);
        return;
      }
      setDrafts((d) => ({ ...d, [selected.id]: data.text ?? "" }));
      setWasFallback((f) => ({ ...f, [selected.id]: false }));
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : "network error");
    } finally {
      setLoadingDraft(false);
    }
  };

  return (
    <Shell>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-white/40">Member Retention Agent</div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            We spot ghosting <span className="gradient-text">14 days before</span> they cancel.
          </h1>
          <p className="mt-2 text-white/60">Drafted in your voice. You hit send.</p>
        </div>
        <div className="glass flex items-center gap-6 rounded-2xl px-6 py-4">
          <div>
            <div className="text-xs text-white/50">At risk</div>
            <div className="text-2xl font-semibold text-pink-300">{members.filter((m) => m.risk === "high").length}</div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <div className="text-xs text-white/50">LTV at stake</div>
            <div className="text-2xl font-semibold gradient-text">$4,560</div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <div>
            <div className="text-xs text-white/50">Reactivation rate</div>
            <div className="text-2xl font-semibold text-lime-300">22%</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Member list */}
        <div className="space-y-3 lg:col-span-2">
          {members.map((m) => {
            const isSel = m.id === selected.id;
            const isSent = sent.includes(m.id);
            return (
              <button
                key={m.id}
                onClick={() => setSelected(m)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  isSel
                    ? "border-pink-400/40 bg-pink-500/[0.06]"
                    : "border-white/5 bg-white/[0.02] hover:bg-white/[0.04]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 text-sm font-semibold">
                    {m.initials}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="font-medium">{m.name}</div>
                      {isSent && (
                        <span className="rounded-full bg-lime-300/15 px-2 py-0.5 text-[10px] text-lime-300">sent</span>
                      )}
                    </div>
                    <div className="text-xs text-white/50">{m.lastVisit} · ${m.ltv} LTV</div>
                  </div>
                  <div className={`flex items-center gap-1 text-xs ${m.risk === "high" ? "text-pink-300" : "text-amber-300"}`}>
                    {m.risk === "high" ? <AlertTriangle className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                    {m.risk}
                  </div>
                </div>
                <div className="mt-2 text-xs text-white/50">{m.reason}</div>
              </button>
            );
          })}
        </div>

        {/* Detail */}
        <motion.div key={selected.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6 lg:col-span-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-violet-500 text-lg font-semibold">
                {selected.initials}
              </div>
              <div>
                <div className="text-xl font-semibold">{selected.name}</div>
                <div className="text-sm text-white/50">{selected.lastVisit} · ${selected.ltv} lifetime value</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70">
                <Phone className="h-3 w-3" /> Call
              </button>
              <button className="flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70">
                <Heart className="h-3 w-3" /> History
              </button>
            </div>
          </div>

          {/* Mini chart */}
          <div className="mt-6 rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="mb-2 text-xs text-white/50">Visit frequency · last 12 weeks</div>
            <div className="flex h-16 items-end gap-1.5">
              {[3, 4, 4, 3, 4, 3, 2, 2, 1, 0, 0, 0].map((v, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-t ${v === 0 ? "bg-pink-500/40" : "bg-gradient-to-t from-pink-500 to-pink-300"}`}
                  style={{ height: `${Math.max(v * 22, 6)}%` }}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-white/40">
              <span>12 wks ago</span>
              <span className="text-pink-300">drop-off zone</span>
              <span>now</span>
            </div>
          </div>

          {/* AI draft */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-lime-300">
                <Sparkles className="h-3.5 w-3.5" /> DRAFTED IN NATALIA&apos;S VOICE
              </div>
              {drafts[selected.id] && (
                <div className="text-lime-300">live · Qwen3.5-122B via IonRouter</div>
              )}
            </div>
            <div className="relative rounded-2xl border border-lime-300/20 bg-lime-300/[0.04] p-4">
              <div className="flex gap-3">
                <MessageSquare className="h-4 w-4 flex-none text-lime-300" />
                <div className="text-sm leading-relaxed text-white/90">
                  {loadingDraft ? (
                    <span className="inline-flex items-center gap-2 text-white/50">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Drafting in Natalia&apos;s voice…
                    </span>
                  ) : draftError ? (
                    <span className="text-amber-300">{draftError}</span>
                  ) : (
                    currentDraft
                  )}
                </div>
              </div>
              <div className="mt-3 flex gap-2 text-[10px] text-white/40">
                <span className="rounded-full border border-white/10 px-2 py-0.5">tone: warm + casual</span>
                <span className="rounded-full border border-white/10 px-2 py-0.5">length: short</span>
                <span className="rounded-full border border-white/10 px-2 py-0.5">channel: SMS</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                onClick={() => setSent((s) => [...s, selected.id])}
                disabled={sent.includes(selected.id) || loadingDraft}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-5 py-2.5 text-sm font-medium glow-pink disabled:opacity-50"
              >
                <Send className="h-4 w-4" /> {sent.includes(selected.id) ? "Sent" : "Send text"}
              </button>
              <button
                onClick={regenerate}
                disabled={loadingDraft}
                className="flex items-center gap-2 rounded-full border border-lime-300/30 bg-lime-300/[0.04] px-5 py-2.5 text-sm text-lime-200 disabled:opacity-50"
              >
                <Wand2 className="h-4 w-4" /> Regenerate with AI
              </button>
              <button className="rounded-full border border-white/10 px-5 py-2.5 text-sm text-white/70">Edit</button>
              <div className="ml-auto text-xs text-white/40">22% reactivation avg</div>
            </div>
          </div>
        </motion.div>
      </div>
    </Shell>
  );
}
