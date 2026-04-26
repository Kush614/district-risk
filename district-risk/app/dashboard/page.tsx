"use client";
import { Shell } from "@/components/shell";
import { motion } from "framer-motion";
import {
  TrendingDown,
  Shield,
  Sparkles,
  Calendar,
  Building,
  AlertTriangle,
  Check,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  RadialBarChart,
  RadialBar,
} from "recharts";

const trend = [
  { m: "Nov", score: 52, premium: 5100 },
  { m: "Dec", score: 58, premium: 4860 },
  { m: "Jan", score: 64, premium: 4520 },
  { m: "Feb", score: 70, premium: 4180 },
  { m: "Mar", score: 74, premium: 3960 },
  { m: "Apr", score: 78, premium: 3840 },
];

const radialData = [{ name: "score", value: 78, fill: "#22d3ee" }];

const completed = [
  { t: "Installed sprinkler test certificate upload", d: "Verified Mar 12 · −$160/yr" },
  { t: "Added security camera at register", d: "Verified Feb 28 · −$120/yr" },
  { t: "Submitted updated COI to landlord", d: "Verified Feb 14 · −$80/yr" },
];

const upcoming = [
  { t: "Add fire-rated egress signage", d: "−7% · ~$45 · 2 wks", priority: "high" },
  { t: "Repair sidewalk tile damage", d: "−$380/yr · ADA exposure", priority: "high" },
  { t: "Quarterly extinguisher tag", d: "−$60/yr · due May 15", priority: "medium" },
];

export default function DashboardPage() {
  return (
    <Shell>
      <div className="mb-8 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-white/40">
            <Building className="h-3.5 w-3.5" />
            Oakland Bagels · 2348 Telegraph Ave · Bound May 1, 2025
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Your readiness score is <span className="gradient-text">improving.</span>
          </h1>
          <p className="mt-2 text-white/60">Every action you complete is locked in for your next renewal. We verify and track each one for you.</p>
        </div>
        <button className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#050810] glow-cyan">
          <Sparkles className="h-4 w-4" /> Re-scan storefront
        </button>
      </div>

      {/* Top row: score gauge + premium trend */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass relative overflow-hidden rounded-2xl p-6">
          <div className="text-xs uppercase tracking-wider text-cyan-300">Readiness Score</div>
          <div className="relative h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart innerRadius="70%" outerRadius="100%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={20} fill="#22d3ee" background={{ fill: "#ffffff10" }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-5xl font-semibold gradient-text">78</div>
              <div className="text-xs text-emerald-300">+26 in 6 months</div>
            </div>
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-white/40">
            <span>Uninsurable</span><span>Preferred</span>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">Premium ↓ Score ↑</div>
              <div className="text-xs text-white/50">6-month trend · continuous underwriting</div>
            </div>
            <div className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] text-emerald-300">−24.7% YoY</div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend}>
                <CartesianGrid stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="m" stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis yAxisId="l" stroke="#22d3ee" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis yAxisId="r" orientation="right" stroke="#fb7185" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip contentStyle={{ background: "#050810", border: "1px solid #ffffff20", borderRadius: 8 }} />
                <Line yAxisId="l" type="monotone" dataKey="score" stroke="#22d3ee" strokeWidth={2.5} dot={{ fill: "#22d3ee", r: 4 }} />
                <Line yAxisId="r" type="monotone" dataKey="premium" stroke="#fb7185" strokeWidth={2.5} dot={{ fill: "#fb7185", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Action plan */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-cyan-300" />
            <span className="text-sm font-medium">Upcoming actions</span>
            <span className="ml-auto rounded-full bg-cyan-400/10 px-2 py-0.5 text-[10px] text-cyan-300">3 active</span>
          </div>
          <div className="space-y-3">
            {upcoming.map((u, i) => (
              <motion.div
                key={u.t}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4"
              >
                <div className={`mt-0.5 h-2 w-2 flex-none rounded-full ${u.priority === "high" ? "bg-rose-400" : "bg-amber-300"}`} />
                <div className="flex-1">
                  <div className="text-sm font-medium">{u.t}</div>
                  <div className="text-xs text-white/50">{u.d}</div>
                </div>
                <button className="rounded-md border border-white/10 px-2 py-1 text-xs text-white/70 hover:bg-white/5">Mark done</button>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.05] p-4">
            <div className="flex items-center gap-2 text-xs text-emerald-300">
              <TrendingDown className="h-4 w-4" /> POTENTIAL SAVINGS IF ALL COMPLETED
            </div>
            <div className="mt-1 text-2xl font-semibold gradient-text">$520/yr</div>
            <div className="text-xs text-white/50">Verified at AI re-scan · applied at renewal</div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-300" />
            <span className="text-sm font-medium">Completed · last 90 days</span>
          </div>
          <div className="space-y-3">
            {completed.map((c) => (
              <div key={c.t} className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <div className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-400/20">
                  <Check className="h-3 w-3 text-emerald-300" />
                </div>
                <div className="flex-1">
                  <div className="text-sm">{c.t}</div>
                  <div className="text-xs text-white/50">{c.d}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 flex-none text-cyan-300" />
              <div>
                <div className="text-sm font-medium">Continuous coverage active</div>
                <div className="mt-1 text-xs text-white/50">
                  Policy auto-adjusts as your score changes. Mitigations verified by AI re-scan plus optional inspector.
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/[0.05] p-4">
            <div className="flex items-center gap-2 text-xs text-amber-300">
              <AlertTriangle className="h-4 w-4" /> COVERAGE GAP DETECTED
            </div>
            <div className="mt-1 text-sm">No cyber liability rider on your current policy.</div>
            <div className="text-xs text-white/50">2 of 3 nearby cafés had POS breach claims last year. Add for $34/mo.</div>
            <button className="mt-3 w-full rounded-md bg-amber-400 px-3 py-1.5 text-xs font-medium text-black">Add cyber rider</button>
          </div>
        </div>
      </div>
    </Shell>
  );
}
