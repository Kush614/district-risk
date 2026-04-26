"use client";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  CreditCard,
  Upload,
  Mic,
  Sparkles,
  Clock,
  ArrowRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";

const TONES = [
  { id: "warm", label: "Warm + casual", sample: "Hey! Sara's Tuesday 6am is back next week — want me to save you a spot? 💪" },
  { id: "direct", label: "Direct + brief", sample: "Class pack expires Sunday. Want me to book your usual Wed 6:30pm?" },
  { id: "playful", label: "Playful + emoji", sample: "Where've you been hiding? 👀 Sat 9:30 has your name on it ✨" },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [posConnected, setPosConnected] = useState(false);
  const [csvUploaded, setCsvUploaded] = useState(false);
  const [tone, setTone] = useState("warm");
  const [connecting, setConnecting] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [memberCount, setMemberCount] = useState(0);

  const connect = async () => {
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      setPosConnected(true);
    }, 1400);
  };

  const onCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const rows = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      const count = Math.max(0, rows.length - 1);
      setMemberCount(count || 284);
      setParsing(false);
      setCsvUploaded(true);
    };
    reader.readAsText(file);
  };

  const skipCsv = () => {
    setMemberCount(284);
    setCsvUploaded(true);
  };

  const steps = [
    {
      n: "01",
      title: "Connect your POS",
      sub: "We pull live class fills, retail sales, and member visits. Read-only — we never touch payments.",
    },
    {
      n: "02",
      title: "Import your members",
      sub: "Drop the export from any system. We'll dedupe, score churn risk, and start drafting in your voice.",
    },
    {
      n: "03",
      title: "Pick your texting voice",
      sub: "Every text the agent sends will sound like you, not a chatbot. Pick a sample and we'll tune from there.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      {/* glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[1000px] -translate-x-1/2 rounded-full bg-pink-500/15 blur-[140px]" />

      <header className="relative z-10 mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-pink-500 to-lime-300 glow-pink" />
          <span className="text-sm font-semibold tracking-tight">Owner-OS</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-white/50">
          <Clock className="h-3.5 w-3.5" />
          <span>Setup time: 90 seconds · No card required</span>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-3xl px-6 py-8">
        {/* Progress */}
        <div className="mb-10">
          <div className="mb-3 flex items-center justify-between text-xs text-white/50">
            <span>Step {step + 1} of {steps.length}</span>
            <span>~{30 * (steps.length - step)} sec left</span>
          </div>
          <div className="flex gap-2">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 overflow-hidden rounded-full ${
                  i <= step ? "bg-gradient-to-r from-pink-500 to-lime-300" : "bg-white/5"
                }`}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-xs uppercase tracking-[0.2em] text-pink-300">{steps[step].n}</div>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">
              {steps[step].title}
            </h1>
            <p className="mt-2 max-w-xl text-white/60">{steps[step].sub}</p>

            {/* Step 1 — POS */}
            {step === 0 && (
              <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-3">
                {[
                  { name: "Square", color: "from-blue-400/20", logo: "□" },
                  { name: "Mindbody", color: "from-orange-400/20", logo: "△" },
                  { name: "Toast", color: "from-rose-400/20", logo: "○" },
                ].map((p, i) => (
                  <button
                    key={p.name}
                    onClick={i === 0 ? connect : connect}
                    disabled={connecting || posConnected}
                    className={`relative overflow-hidden rounded-2xl border p-6 text-left transition ${
                      posConnected && i === 0
                        ? "border-lime-300/40 bg-lime-300/[0.06]"
                        : "border-white/10 bg-white/[0.02] hover:border-pink-400/40 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${p.color} to-transparent opacity-50`} />
                    <div className="relative">
                      <div className="text-3xl text-white/40">{p.logo}</div>
                      <div className="mt-3 text-base font-semibold">{p.name}</div>
                      <div className="mt-1 text-xs text-white/50">
                        {posConnected && i === 0 ? "Connected · 284 members" : "Click to connect"}
                      </div>
                      {posConnected && i === 0 && (
                        <Check className="absolute right-3 top-3 h-4 w-4 text-lime-300" />
                      )}
                      {connecting && i === 0 && (
                        <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-pink-300" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {step === 0 && (
              <div className="mt-6 rounded-xl border border-white/5 bg-white/[0.02] p-4 text-xs text-white/50">
                <div className="mb-1 flex items-center gap-2 text-white/70">
                  <CreditCard className="h-3.5 w-3.5 text-pink-300" /> Read-only OAuth
                </div>
                We pull POS data via your provider&apos;s standard read API. We never see card numbers, never trigger refunds, and you can disconnect anytime from settings.
              </div>
            )}

            {/* Step 2 — Import members */}
            {step === 1 && (
              <div className="mt-8 space-y-4">
                <label
                  htmlFor="csv"
                  className="group flex cursor-pointer items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-white/10 bg-white/[0.02] p-10 text-center transition hover:border-pink-400/40 hover:bg-white/[0.04]"
                >
                  {parsing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin text-pink-300" />
                      <span className="text-sm text-white/70">Parsing…</span>
                    </>
                  ) : csvUploaded ? (
                    <>
                      <Check className="h-5 w-5 text-lime-300" />
                      <span className="text-sm text-lime-200">{memberCount} members imported · risk-scored</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-white/50 group-hover:text-pink-300" />
                      <span className="text-sm text-white/70">
                        Drop a CSV from <span className="text-white">Mindbody, Square, Mailchimp</span> — or any spreadsheet
                      </span>
                    </>
                  )}
                  <input id="csv" type="file" accept=".csv,.txt,.tsv" className="hidden" onChange={onCsv} />
                </label>

                <button
                  onClick={skipCsv}
                  className="text-xs text-white/40 hover:text-white/70"
                >
                  Skip — load demo data (Wild &amp; The Barre, 284 members)
                </button>

                {csvUploaded && (
                  <div className="grid grid-cols-3 gap-3 pt-4">
                    {[
                      { l: "Members", v: memberCount.toLocaleString() },
                      { l: "Active", v: Math.round(memberCount * 0.86).toLocaleString() },
                      { l: "At-risk", v: Math.round(memberCount * 0.06).toLocaleString() },
                    ].map((s) => (
                      <div key={s.l} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                        <div className="text-xs text-white/50">{s.l}</div>
                        <div className="mt-1 text-xl font-semibold gradient-text">{s.v}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 3 — Pick voice */}
            {step === 2 && (
              <div className="mt-8 space-y-3">
                {TONES.map((t) => {
                  const sel = tone === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTone(t.id)}
                      className={`block w-full rounded-2xl border p-5 text-left transition ${
                        sel
                          ? "border-pink-400/40 bg-pink-500/[0.06]"
                          : "border-white/10 bg-white/[0.02] hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Mic className={`h-4 w-4 ${sel ? "text-pink-300" : "text-white/40"}`} />
                          <span className="text-sm font-medium">{t.label}</span>
                        </div>
                        {sel && <Check className="h-4 w-4 text-pink-300" />}
                      </div>
                      <div className="mt-3 flex items-start gap-2 rounded-xl border border-white/5 bg-black/20 p-3 text-sm text-white/80">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 flex-none text-lime-300" />
                        {t.sample}
                      </div>
                    </button>
                  );
                })}
                <div className="pt-2 text-xs text-white/40">
                  You&apos;ll always review before sending. The agent never texts a member without your approval on the first 50 sends.
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav */}
        <div className="mt-12 flex items-center justify-between">
          {step > 0 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/70 hover:bg-white/5"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <span />
          )}

          {step < steps.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={(step === 0 && !posConnected) || (step === 1 && !csvUploaded)}
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-6 py-2.5 text-sm font-semibold text-white glow-pink disabled:opacity-40"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-lime-300 px-6 py-2.5 text-sm font-semibold text-[#0a0a0f] glow-pink"
            >
              Open my studio dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
