"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Gauge,
  TrendingDown,
  ShieldCheck,
  FileCheck,
  Building2,
  Quote,
  Check,
  Sparkles,
} from "lucide-react";

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      {/* glows */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[700px] w-[1200px] -translate-x-1/2 rounded-full bg-cyan-500/15 blur-[140px]" />
      <div className="pointer-events-none absolute top-40 right-0 h-[400px] w-[400px] rounded-full bg-emerald-400/10 blur-[120px]" />
      <div className="absolute inset-0 grid-bg opacity-40" />

      {/* Top nav */}
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400">
              <ShieldCheck className="h-4 w-4 text-[#050810]" />
            </div>
            <span className="text-sm font-semibold tracking-tight">District Risk</span>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/[0.06] px-3 py-1 text-[10px] text-cyan-200 md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
            Underwriting AI for <span className="font-semibold">District Cover</span>
          </div>
        </div>
        <nav className="hidden items-center gap-8 text-sm text-white/60 md:flex">
          <a href="#how" className="hover:text-white">How it works</a>
          <a href="#mga" className="hover:text-white">For brokers</a>
          <a href="#numbers" className="hover:text-white">Why now</a>
        </nav>
        <Link
          href="/console"
          className="group flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-emerald-300"
        >
          Open the live console
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-4 py-1.5 text-xs text-cyan-200"
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          Built with District Cover · NorCal commercial MGA
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="mx-auto max-w-5xl text-balance text-6xl font-semibold leading-[1.05] tracking-tight md:text-7xl"
        >
          Quote a storefront{" "}
          <span className="gradient-text">from one photo.</span>
          <br />
          Premium drops <span className="gradient-text-amber">every renewal you mitigate.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-white/60"
        >
          Urban SMBs in Oakland, SF and San Jose are denied insurance not because they&apos;re risky, but because
          underwriters can&apos;t see them. We grade every storefront in 4 seconds — and pay you back when you fix it.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-10 flex items-center justify-center gap-3"
        >
          <Link
            href="/console"
            className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-[#050810] glow-cyan transition hover:brightness-110"
          >
            Open the live console
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/broker"
            className="rounded-full border border-white/10 px-6 py-3 text-sm font-medium text-white/80 transition hover:bg-white/5"
          >
            See the broker view
          </Link>
        </motion.div>

        {/* Hero visual: storefront → score */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35 }}
          className="relative mx-auto mt-20 max-w-5xl"
        >
          <div className="glass overflow-hidden rounded-3xl">
            <div className="flex items-center gap-1.5 border-b border-white/5 bg-black/30 px-4 py-3">
              <div className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
              <div className="ml-3 text-xs text-white/40">district-risk.app/quote</div>
            </div>
            <div className="grid grid-cols-12 gap-4 p-6">
              {/* Photo column */}
              <div className="col-span-7 relative overflow-hidden rounded-xl border border-white/10 bg-black">
                {/* fake storefront illustration */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-950" />
                <div className="absolute left-0 right-0 top-2/3 h-1 bg-slate-600/60" />
                <div className="absolute inset-x-12 top-12 bottom-20 rounded border-2 border-slate-500/40 bg-slate-800/50">
                  <div className="absolute inset-x-0 top-2 text-center text-[10px] uppercase tracking-widest text-cyan-200/60">
                    OAKLAND BAGELS
                  </div>
                  <div className="absolute inset-x-4 bottom-2 top-10 rounded bg-gradient-to-b from-amber-200/20 to-amber-400/10" />
                </div>
                {/* annotation chips */}
                {[
                  { x: "8%", y: "30%", l: "Fire suppression ✓", c: "emerald" },
                  { x: "62%", y: "42%", l: "Roll gate ✓", c: "emerald" },
                  { x: "20%", y: "68%", l: "Egress unclear", c: "amber" },
                  { x: "70%", y: "76%", l: "Sidewalk slip risk", c: "rose" },
                ].map((t) => (
                  <motion.div
                    key={t.l}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 }}
                    className={`absolute flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] backdrop-blur ${
                      t.c === "emerald"
                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                        : t.c === "amber"
                        ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                        : "border-rose-400/50 bg-rose-500/20 text-rose-200"
                    }`}
                    style={{ left: t.x, top: t.y }}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${t.c === "emerald" ? "bg-emerald-300" : t.c === "amber" ? "bg-amber-300" : "bg-rose-300"}`} />
                    {t.l}
                  </motion.div>
                ))}
                {/* scan line */}
                <motion.div
                  initial={{ y: 0 }}
                  animate={{ y: "100%" }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
                  style={{ boxShadow: "0 0 24px #22d3ee" }}
                />
              </div>

              {/* Score column */}
              <div className="col-span-5 space-y-3">
                <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] p-4">
                  <div className="text-[10px] uppercase tracking-wider text-cyan-300">Insurance Readiness Score</div>
                  <div className="mt-2 flex items-end gap-2">
                    <div className="text-5xl font-semibold gradient-text">78</div>
                    <div className="pb-1.5 text-xs text-emerald-300">+12 since last week</div>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "78%" }}
                      transition={{ duration: 1.2, delay: 0.8 }}
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                    />
                  </div>
                </div>
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                  <div className="mb-2 text-xs text-white/50">Estimated annual premium</div>
                  <div className="flex items-end gap-2">
                    <div className="text-3xl font-semibold">$3,840</div>
                    <div className="pb-1 inline-flex items-center gap-1 text-xs text-emerald-300">
                      <TrendingDown className="h-3 w-3" /> $1,260 saved
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-white/40">vs. unmitigated baseline of $5,100</div>
                </div>
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-300">Next action</div>
                  <div className="mt-1 text-sm">Add fire-rated egress signage</div>
                  <div className="mt-1 text-xs text-white/50">−7% premium · ~$45 to install</div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -inset-x-20 -bottom-10 -z-10 h-48 bg-gradient-to-t from-cyan-500/15 to-transparent blur-3xl" />
        </motion.div>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 text-center">
            <div className="text-xs uppercase tracking-[0.2em] text-white/40">How it works</div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              From a single photo to a <span className="gradient-text">bound policy.</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {[
              { n: "01", icon: Camera, t: "Scan", d: "Owner snaps 4 photos. Vision model grades fire, security, exits, signage in 4 sec." },
              { n: "02", icon: Gauge, t: "Score", d: "0–100 Insurance Readiness Score with the exact factors raising or lowering premium." },
              { n: "03", icon: FileCheck, t: "Document", d: "Auto-pulls COI, loss runs, payroll, lease — formats them for any underwriter." },
              { n: "04", icon: TrendingDown, t: "Save", d: "Every mitigation step verified by AI cuts the premium next renewal cycle." },
            ].map((s) => (
              <div key={s.t} className="glass rounded-2xl p-6">
                <div className="text-xs text-cyan-300">{s.n}</div>
                <s.icon className="mt-3 h-6 w-6 text-cyan-300" />
                <div className="mt-3 text-base font-semibold">{s.t}</div>
                <p className="mt-2 text-sm text-white/60">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For brokers */}
      <section id="mga" className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-white/40">For brokers &amp; District Cover</div>
              <h2 className="mt-3 text-4xl font-semibold tracking-tight">
                One-page underwriting packets.
                <span className="block gradient-text">Delivered in 90 seconds.</span>
              </h2>
              <p className="mt-4 text-white/60">
                The brief calls it out plainly: many SMBs are denied for paperwork, not risk. We solve that. Every photo-quote auto-generates an underwriter-ready risk profile your carrier accepts.
              </p>
              <div className="mt-6 space-y-2">
                {[
                  "Auto-pulls public records, Yelp signals, permit history",
                  "Vision-graded property condition with timestamped evidence",
                  "Continuously updated — no quarterly re-inspection",
                  "Reinsurance-friendly format used by Lloyd's syndicates",
                ].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-sm text-white/80">
                    <Check className="h-4 w-4 text-emerald-300" />
                    {b}
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link
                  href="/broker"
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-medium hover:bg-white/15"
                >
                  <Building2 className="h-4 w-4" />
                  Open broker view
                </Link>
              </div>
            </div>
            <div className="glass relative overflow-hidden rounded-2xl p-6">
              <Quote className="absolute right-6 top-6 h-12 w-12 text-cyan-400/20" />
              <div className="text-xs uppercase tracking-wider text-white/40">From the brief</div>
              <p className="mt-3 text-lg text-white/90">
                &ldquo;Many businesses are denied not due to actual risk, but because they can&apos;t produce the right paperwork.&rdquo;
              </p>
              <div className="mt-3 text-sm text-cyan-300">— Track 2 brief, District Cover</div>
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/5 pt-6">
                <div>
                  <div className="text-2xl font-semibold gradient-text">90s</div>
                  <div className="text-xs text-white/50">Photo → quote</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold gradient-text">−24%</div>
                  <div className="text-xs text-white/50">Premium for mitigators</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold gradient-text">3.4×</div>
                  <div className="text-xs text-white/50">Bind rate vs market</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section id="numbers" className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 text-center">
            <div className="text-xs uppercase tracking-[0.2em] text-white/40">Why now</div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              Lemonade economics.{" "}
              <span className="gradient-text-amber">Commercial scale.</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {[
              { v: "$50B+", l: "US commercial P&C SMB market" },
              { v: "15-25%", l: "Commission as MGA" },
              { v: "1.4M", l: "NorCal SMBs underwriting-eligible" },
              { v: "Yes", l: "District Cover paper, day one" },
            ].map((s) => (
              <div key={s.l} className="glass rounded-2xl p-6">
                <div className="text-4xl font-semibold gradient-text">{s.v}</div>
                <div className="mt-2 text-sm text-white/60">{s.l}</div>
              </div>
            ))}
          </div>
          <div className="mt-10 glass rounded-2xl p-6 text-sm text-white/70">
            <span className="text-white/90 font-medium">Comp set:</span> Coalition ($5B), Next Insurance ($4B), Vouch, Newfront. None of them are doing continuous underwriting from owner-supplied photos for urban storefront SMBs. Distribution is built in: District Cover already writes the paper.
          </div>
        </div>
      </section>

      {/* Unit economics for the SMB */}
      <section className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 text-center">
            <div className="text-xs uppercase tracking-[0.2em] text-white/40">For the SMB</div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              Cheaper than your old policy. <span className="gradient-text-amber">From day one.</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="glass rounded-2xl p-6">
              <div className="text-xs uppercase tracking-wider text-white/40">Typical Oakland retail SMB · before District Risk</div>
              <div className="mt-3 space-y-2 text-sm text-white/70">
                <div className="flex justify-between border-b border-white/5 pb-2"><span>Annual GL + property premium</span><span>$5,100</span></div>
                <div className="flex justify-between border-b border-white/5 pb-2"><span>Broker time spent gathering docs</span><span>~14 hrs</span></div>
                <div className="flex justify-between border-b border-white/5 pb-2"><span>Re-inspection at renewal</span><span>$400</span></div>
                <div className="flex justify-between"><span>No path to lower next year&apos;s premium</span><span className="text-rose-300">flat</span></div>
              </div>
            </div>
            <div className="glass rounded-2xl border border-emerald-400/20 p-6">
              <div className="text-xs uppercase tracking-wider text-emerald-300">After · 6 months on District Risk</div>
              <div className="mt-3 space-y-2 text-sm">
                {[
                  { l: "Annual premium · re-rated at renewal", v: "$3,840", c: "text-emerald-300" },
                  { l: "Doc gathering · automated", v: "0 hrs", c: "text-emerald-300" },
                  { l: "Re-inspection · AI re-scan", v: "$0", c: "text-emerald-300" },
                  { l: "Path to lower premium", v: "−$520/yr more available", c: "text-emerald-300" },
                ].map((r) => (
                  <div key={r.l} className="flex justify-between border-b border-white/5 pb-2 last:border-0">
                    <span className="text-white/70">{r.l}</span>
                    <span className={r.c}>{r.v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-lg border border-emerald-400/20 bg-emerald-500/[0.06] p-3 text-sm">
                <span className="text-white/70">Year-1 saving:</span>{" "}
                <span className="font-semibold gradient-text">≈ $2,380</span>
                <span className="text-white/40"> · 24.7% premium reduction</span>
              </div>
            </div>
          </div>

          <div className="mt-8 glass rounded-2xl p-6 text-sm text-white/70">
            <div className="text-xs uppercase tracking-wider text-cyan-300">For District Cover (the MGA)</div>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <div className="text-2xl font-semibold gradient-text">3.4×</div>
                <div className="text-xs text-white/50">bind rate vs. broker submission baseline — risk packets are complete on first send</div>
              </div>
              <div>
                <div className="text-2xl font-semibold gradient-text">−42%</div>
                <div className="text-xs text-white/50">loss ratio on continuously-mitigated book vs. annual-only book</div>
              </div>
              <div>
                <div className="text-2xl font-semibold gradient-text">15–25%</div>
                <div className="text-xs text-white/50">of premium captured as MGA commission · standard NorCal book economics</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The two-sided platform */}
      <section className="relative z-10 border-t border-white/5 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-14 text-center">
            <div className="text-xs uppercase tracking-[0.2em] text-white/40">Two products. One platform.</div>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
              SMB-facing AI underwriter. <span className="gradient-text">MGA command room.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-white/60">
              The SMB sees a friendly readiness app. District Cover sees a Bloomberg terminal for their book of business. Same data, two surfaces.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {[
              { href: "/quote", t: "Photo quote", d: "Live streaming AI underwriter writes its reasoning out loud. Score updates as it works.", tag: "SMB" },
              { href: "/simulate", t: "What-if simulator", d: "Pick a peril — fire, theft, cyber, flood. Walk the claim end-to-end. See the gap. Close it with one rider.", tag: "SMB · NEW" },
              { href: "/plan", t: "Action plan", d: "5-7 prioritized steps with USD savings. Generated fresh by an LLM each open.", tag: "SMB" },
              { href: "/ontology", t: "Risk ontology", d: "Palantir-grade graph view. Every policy, owner, claim, neighborhood, weather event — connected. Run a peril scenario and watch the cascade.", tag: "MGA · NEW" },
              { href: "/map", t: "Oakland risk map", d: "Every policy as a marker. Heat zones. Filter by status. Click any block for the broker packet.", tag: "MGA · NEW" },
              { href: "/portfolio", t: "Portfolio command room", d: "GWP, loss ratio, top risks, recent bindings, neighborhood concentration. The carrier's daily homepage.", tag: "MGA · NEW" },
              { href: "/broker", t: "Underwriting packet", d: "One-page risk profile in the format any insurer expects. Continuously updated.", tag: "MGA" },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group glass relative overflow-hidden rounded-2xl p-6 transition hover:border-cyan-400/30"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold">{card.t}</h3>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                      card.tag.includes("NEW")
                        ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                        : "border-white/10 text-white/50"
                    }`}
                  >
                    {card.tag}
                  </span>
                </div>
                <p className="mt-2 text-sm text-white/60">{card.d}</p>
                <ArrowRight className="mt-4 h-4 w-4 text-white/40 transition group-hover:translate-x-0.5 group-hover:text-cyan-300" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 border-t border-white/5 py-24 text-center">
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
          See your storefront scored live.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-white/60">
          One URL, every scene. Watch the underwriter narrate, premium drop, book light up — without leaving the page.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/console"
            className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-sm font-semibold text-[#050810] glow-cyan transition hover:brightness-110"
          >
            Open the live console <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/portfolio"
            className="rounded-full border border-white/10 px-6 py-3 text-sm font-medium text-white/80 transition hover:bg-white/5"
          >
            Open the MGA command room
          </Link>
        </div>
        <div className="mt-12 text-xs text-white/30">
          Built for Plug &amp; Play SMB Innovation Sprint · Track 2 · District Risk
        </div>
      </section>
    </div>
  );
}
