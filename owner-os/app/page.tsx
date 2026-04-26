"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Users,
  Bot,
  Sparkles,
  Boxes,
  TrendingUp,
  Zap,
  Check,
  Quote,
} from "lucide-react";

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      {/* glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[700px] w-[1200px] -translate-x-1/2 rounded-full bg-pink-500/20 blur-[140px]" />
      <div className="pointer-events-none absolute -top-20 right-0 h-[400px] w-[400px] rounded-full bg-lime-400/10 blur-[120px]" />

      {/* Top nav */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-pink-500 to-lime-300 glow-pink" />
          <span className="text-sm font-semibold tracking-tight">Owner-OS</span>
          <span className="ml-2 rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/50">
            Plug &amp; Play · Track 1
          </span>
        </div>
        <nav className="hidden items-center gap-8 text-sm text-white/60 md:flex">
          <a href="#features" className="hover:text-white">Product</a>
          <a href="#pilots" className="hover:text-white">Pilots</a>
          <a href="#economics" className="hover:text-white">Why now</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/onboarding"
            className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition hover:bg-white/5"
          >
            90-sec onboarding
          </Link>
          <Link
            href="/dashboard"
            className="group flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-lime-300"
          >
            Live demo
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-4 py-1.5 text-xs text-white/70"
        >
          <Sparkles className="h-3.5 w-3.5 text-lime-300" />
          The Toast playbook for the 6M SMBs Toast doesn&apos;t serve
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="mx-auto max-w-5xl text-balance text-6xl font-semibold leading-[1.05] tracking-tight md:text-7xl"
        >
          The AI operating system for{" "}
          <span className="gradient-text">studios, salons &amp; boutiques.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-white/60"
        >
          Inventory, members, marketing, and the back office — replaced by one agent. Phone-camera scans your shelves. Voice books your classes. Renewals run themselves.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-10 flex items-center justify-center gap-3"
        >
          <Link
            href="/dashboard"
            className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-6 py-3 text-sm font-semibold text-white glow-pink transition hover:brightness-110"
          >
            Open the studio dashboard
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/scan"
            className="rounded-full border border-white/10 px-6 py-3 text-sm font-medium text-white/80 transition hover:bg-white/5"
          >
            See the AI scan
          </Link>
        </motion.div>

        {/* Hero visual */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="relative mx-auto mt-20 max-w-5xl"
        >
          <div className="glass overflow-hidden rounded-3xl">
            <div className="flex items-center gap-1.5 border-b border-white/5 bg-black/20 px-4 py-3">
              <div className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-green-400/70" />
              <div className="ml-3 text-xs text-white/40">owner-os.app/dashboard</div>
            </div>
            <div className="grid grid-cols-12 gap-4 p-6 dotted-bg">
              {/* Mini dashboard preview */}
              <div className="col-span-8 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: "Active members", v: "284", d: "+12 this wk", c: "from-pink-500/30" },
                    { label: "Class fill rate", v: "91%", d: "+6 pts", c: "from-lime-300/30" },
                    { label: "Auto-actions", v: "14", d: "today", c: "from-violet-400/30" },
                  ].map((k) => (
                    <div key={k.label} className={`relative overflow-hidden rounded-xl border border-white/5 bg-gradient-to-br ${k.c} to-transparent p-4`}>
                      <div className="text-xs text-white/50">{k.label}</div>
                      <div className="mt-1 text-2xl font-semibold">{k.v}</div>
                      <div className="text-xs text-lime-300/80">{k.d}</div>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="text-sm font-medium">Weekly attendance forecast</div>
                    <div className="rounded-full bg-lime-300/10 px-2 py-0.5 text-[10px] text-lime-300">AI</div>
                  </div>
                  <div className="flex h-32 items-end gap-2">
                    {[40, 62, 55, 70, 88, 95, 80].map((h, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ duration: 0.8, delay: 0.5 + i * 0.05 }}
                        className="flex-1 rounded-t bg-gradient-to-t from-pink-500 to-pink-300"
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="col-span-4 space-y-3">
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                  <div className="mb-2 flex items-center gap-2 text-xs text-white/50">
                    <Bot className="h-3.5 w-3.5 text-lime-300" /> Agent activity
                  </div>
                  {["Reordered Lululemon bands", "Texted 3 at-risk members", "Posted IG reel"].map((t, i) => (
                    <motion.div
                      key={t}
                      initial={{ opacity: 0, x: 6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + i * 0.1 }}
                      className="border-b border-white/5 py-2 text-xs text-white/80 last:border-0"
                    >
                      {t}
                    </motion.div>
                  ))}
                </div>
                <div className="rounded-xl border border-pink-400/20 bg-pink-500/[0.06] p-4">
                  <div className="text-[10px] uppercase tracking-wider text-pink-300">Stockout alert</div>
                  <div className="mt-1 text-sm">Resistance bands run out in 6 days.</div>
                  <button className="mt-3 w-full rounded-md bg-pink-500 px-3 py-1.5 text-xs font-medium text-white">
                    Approve auto-reorder
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -inset-x-20 -bottom-10 -z-10 h-48 bg-gradient-to-t from-pink-500/20 to-transparent blur-3xl" />
        </motion.div>
      </section>

      {/* Pain → solution */}
      <section id="features" className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 text-center">
            <div className="text-xs uppercase tracking-[0.2em] text-white/40">Why this exists</div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              Six pain points. <span className="gradient-text">One agent.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-white/60">
              We interviewed Bay Area SMB owners. They&apos;re drowning in paper. We replaced the paper with an autonomous worker that never sleeps.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { icon: Camera, title: "Phone-camera inventory", body: "Scan a shelf, get a live SKU table. Restock auto-fires when stock dips below predicted demand.", tag: "Inventory + Manual work" },
              { icon: Users, title: "Member retention agent", body: "Spots ghosting members 14 days early. Texts them in your voice. Reactivates ~22% on average.", tag: "Customers + Data" },
              { icon: Bot, title: "Brand-on-autopilot", body: "Drafts IG reels, replies to reviews, books press from your photos. Zero new accounts to learn.", tag: "Branding" },
              { icon: Boxes, title: "Class-pack & POS", body: "Mind­body without the migration headache. We import your spreadsheet, not your soul.", tag: "Workflow" },
              { icon: TrendingUp, title: "Demand forecasting", body: "Knows that the Outside Lands weekend means 38% more 6am slots. Adjusts staffing before you ask.", tag: "Data" },
              { icon: Zap, title: "Voice front desk", body: "24/7 multilingual phone agent. Books, reschedules, answers FAQs. <300ms latency.", tag: "Hiring" },
            ].map((f) => (
              <div key={f.title} className="glass group relative overflow-hidden rounded-2xl p-6 transition hover:border-pink-400/30">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500/20 to-lime-300/10 ring-1 ring-pink-400/20">
                  <f.icon className="h-5 w-5 text-pink-300" />
                </div>
                <div className="text-base font-semibold">{f.title}</div>
                <p className="mt-2 text-sm text-white/60">{f.body}</p>
                <div className="mt-4 inline-flex rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/40">
                  {f.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pilot */}
      <section id="pilots" className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-white/40">Pilot business</div>
              <h2 className="mt-3 text-4xl font-semibold tracking-tight">
                Wild &amp; The Barre.
                <span className="block gradient-text">Redwood City, CA.</span>
              </h2>
              <p className="mt-4 text-white/60">
                Founded by Natalia Ilyasova, a former finance pro who turned barre into a business. Today she juggles a class scheduler, a separate retention spreadsheet, IG, Mailchimp, and Square. Owner-OS replaces all five.
              </p>
              <div className="mt-6 space-y-2">
                {[
                  "Imports historical Mindbody data on day one",
                  "AI re-engagement texts in Natalia's voice",
                  "Auto-fills empty 6:30am slots from the waitlist",
                  "Predicts retail stockouts 7 days ahead",
                ].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-sm text-white/80">
                    <Check className="h-4 w-4 text-lime-300" />
                    {b}
                  </div>
                ))}
              </div>
            </div>
            <div className="glass relative overflow-hidden rounded-2xl p-6">
              <Quote className="absolute right-6 top-6 h-12 w-12 text-pink-400/20" />
              <div className="text-xs uppercase tracking-wider text-white/40">Customer quote · brief</div>
              <p className="mt-3 text-lg text-white/90">
                &ldquo;In-person studio fitness with a community feel. Class capacity, retention, retail — every system is a different login.&rdquo;
              </p>
              <div className="mt-3 text-sm text-pink-300">— Natalia, Wild &amp; The Barre</div>
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/5 pt-6">
                <div>
                  <div className="text-2xl font-semibold gradient-text">5 → 1</div>
                  <div className="text-xs text-white/50">Tools collapsed</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold gradient-text">22%</div>
                  <div className="text-xs text-white/50">Reactivation</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold gradient-text">6 hrs</div>
                  <div className="text-xs text-white/50">Saved / week</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Economics */}
      <section id="economics" className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 text-center">
            <div className="text-xs uppercase tracking-[0.2em] text-white/40">Why now</div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              Toast economics. <span className="gradient-text">10× the market.</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {[
              { v: "6M+", l: "US non-restaurant retail/service SMBs" },
              { v: "$300/mo", l: "Average ACV target" },
              { v: "30 bps", l: "Embedded payments take rate" },
              { v: "$20B+", l: "TAM (SaaS + payments)" },
            ].map((s) => (
              <div key={s.l} className="glass rounded-2xl p-6">
                <div className="text-4xl font-semibold gradient-text">{s.v}</div>
                <div className="mt-2 text-sm text-white/60">{s.l}</div>
              </div>
            ))}
          </div>
          <div className="mt-10 glass rounded-2xl p-6 text-sm text-white/70">
            <span className="text-white/90 font-medium">Comp set:</span> Toast ($13B), Mindbody (acq. $1.9B), Owner.com ($1B). None of them serve studios + salons + boutiques + jewelry shops with a single AI-native stack. We do.
          </div>
        </div>
      </section>

      {/* ROI */}
      <section className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <div className="text-xs uppercase tracking-[0.2em] text-white/40">Pays for itself in week 2</div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              ROI math, <span className="gradient-text">on the back of a napkin.</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="glass rounded-2xl p-6">
              <div className="text-xs uppercase tracking-wider text-white/40">Cost</div>
              <div className="mt-2 text-4xl font-semibold">$299<span className="text-lg text-white/40">/mo</span></div>
              <div className="mt-1 text-sm text-white/60">Flat — no per-seat, no per-class, no per-text fees.</div>
            </div>
            <div className="glass rounded-2xl p-6">
              <div className="text-xs uppercase tracking-wider text-lime-300">Returned in week 1</div>
              <div className="mt-3 space-y-2 text-sm">
                {[
                  { l: "6 hrs of owner time saved", v: "= $480 (at $80/hr)" },
                  { l: "3 reactivated members @ $180 LTV", v: "= $540" },
                  { l: "1 Saturday class added from waitlist", v: "= $1,840/mo" },
                  { l: "Stockout avoided on retail bands", v: "= $312" },
                ].map((r) => (
                  <div key={r.l} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0">
                    <span className="text-white/70">{r.l}</span>
                    <span className="text-lime-300">{r.v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg border border-lime-300/20 bg-lime-300/[0.05] p-3 text-sm">
                <span className="text-white/70">Net month 1:</span>{" "}
                <span className="font-semibold gradient-text">≈ +$2,873</span>
                <span className="text-white/40"> · 9.6× ROI</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 border-t border-white/5 py-24 text-center">
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
          Run the live demo.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-white/60">
          Four screens. Real Wild &amp; The Barre data. The AI agent makes 14 decisions while you watch.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-6 py-3 text-sm font-semibold text-white glow-pink transition hover:brightness-110"
          >
            Open dashboard <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/agent"
            className="rounded-full border border-white/10 px-6 py-3 text-sm font-medium text-white/80 transition hover:bg-white/5"
          >
            Watch the agent live
          </Link>
        </div>
        <div className="mt-12 text-xs text-white/30">
          Built for Plug &amp; Play SMB Innovation Sprint · Track 1 · Owner-OS
        </div>
      </section>
    </div>
  );
}
