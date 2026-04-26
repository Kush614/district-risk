"use client";
import { Shell } from "@/components/shell";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  Boxes,
  DollarSign,
  Sparkles,
  AlertCircle,
  ArrowUpRight,
  Bot,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

const revenueData = [
  { d: "Mon", v: 1820, f: 1900 },
  { d: "Tue", v: 2240, f: 2200 },
  { d: "Wed", v: 1960, f: 2050 },
  { d: "Thu", v: 2780, f: 2700 },
  { d: "Fri", v: 3120, f: 3050 },
  { d: "Sat", v: 4180, f: 4250 },
  { d: "Sun", v: 3640, f: 3700 },
];

const kpis = [
  { label: "MRR", value: "$28,940", delta: "+18.2%", icon: DollarSign, color: "from-pink-500/30" },
  { label: "Active members", value: "284", delta: "+12 this wk", icon: Users, color: "from-lime-300/30" },
  { label: "Class fill rate", value: "91%", delta: "+6 pts", icon: TrendingUp, color: "from-violet-400/30" },
  { label: "Retail margin", value: "62%", delta: "+4 pts", icon: Boxes, color: "from-pink-500/30" },
];

const agentLog = [
  { t: "2 min ago", a: "Reordered 24× Lululemon resistance bands", tag: "Inventory" },
  { t: "11 min ago", a: "Texted 3 at-risk members in Natalia's voice", tag: "Retention" },
  { t: "26 min ago", a: "Posted IG reel from Saturday's class", tag: "Marketing" },
  { t: "1 hr ago", a: "Auto-filled empty 6:30am slot from waitlist", tag: "Scheduling" },
  { t: "2 hr ago", a: "Replied to 4 Yelp reviews (drafts pending review)", tag: "Reputation" },
];

export default function Dashboard() {
  return (
    <Shell>
      <div className="mb-10 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-white/40">
            <span className="rounded-full bg-pink-500/10 px-2 py-0.5 text-pink-300">LIVE</span>
            Wild &amp; The Barre · Redwood City
          </div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Good morning, Natalia.</h1>
          <p className="mt-2 text-white/60">
            Your agent shipped 14 actions while you slept. Here&apos;s the studio at a glance.
          </p>
        </div>
        <button className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-5 py-2.5 text-sm font-medium glow-pink">
          <Sparkles className="h-4 w-4" /> Ask the agent
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {kpis.map((k, i) => (
          <motion.div
            key={k.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`relative overflow-hidden rounded-2xl border border-white/5 bg-gradient-to-br ${k.color} to-transparent p-5`}
          >
            <div className="flex items-center justify-between text-white/60">
              <span className="text-xs">{k.label}</span>
              <k.icon className="h-4 w-4 text-white/40" />
            </div>
            <div className="mt-2 text-3xl font-semibold tracking-tight">{k.value}</div>
            <div className="mt-1 inline-flex items-center gap-1 text-xs text-lime-300">
              <ArrowUpRight className="h-3 w-3" /> {k.delta}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chart + Alerts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium">Revenue · this week</div>
              <div className="text-xs text-white/50">Actual vs AI forecast (lime)</div>
            </div>
            <div className="rounded-full bg-lime-300/10 px-2 py-0.5 text-[10px] text-lime-300">+2.1% vs forecast</div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec4899" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#ec4899" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d4fb59" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#d4fb59" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="d" stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff40" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip contentStyle={{ background: "#0a0a0f", border: "1px solid #ffffff20", borderRadius: 8 }} />
                <Area type="monotone" dataKey="f" stroke="#d4fb59" strokeDasharray="4 4" fill="url(#g2)" />
                <Area type="monotone" dataKey="v" stroke="#ec4899" strokeWidth={2} fill="url(#g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-pink-400/20 bg-pink-500/[0.07] p-5">
            <div className="flex items-center gap-2 text-xs text-pink-300">
              <AlertCircle className="h-4 w-4" /> STOCKOUT IN 6 DAYS
            </div>
            <div className="mt-2 text-base">Lululemon resistance bands</div>
            <div className="mt-1 text-xs text-white/60">Predicted depletion: Thu Apr 30. Reorder 24 units (~$312).</div>
            <div className="mt-4 flex gap-2">
              <button className="flex-1 rounded-md bg-pink-500 px-3 py-1.5 text-xs font-medium text-white">Auto-reorder</button>
              <button className="rounded-md border border-white/10 px-3 py-1.5 text-xs">Snooze</button>
            </div>
          </div>

          <div className="rounded-2xl border border-lime-300/20 bg-lime-300/[0.05] p-5">
            <div className="flex items-center gap-2 text-xs text-lime-300">
              <Sparkles className="h-4 w-4" /> AGENT INSIGHT
            </div>
            <div className="mt-2 text-base">Add a 7am Sat class</div>
            <div className="mt-1 text-xs text-white/60">3 weeks of waitlist overflow. Forecast: 88% fill rate. Adds ~$1,840/mo.</div>
            <button className="mt-4 w-full rounded-md bg-lime-300 px-3 py-1.5 text-xs font-medium text-black">Approve schedule change</button>
          </div>
        </div>
      </div>

      {/* Agent log + class roster */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-lime-300" />
              <span className="text-sm font-medium">Agent activity · today</span>
            </div>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">14 actions</span>
          </div>
          <div className="divide-y divide-white/5">
            {agentLog.map((e) => (
              <div key={e.a} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="h-1.5 w-1.5 rounded-full bg-lime-300" />
                  <div>
                    <div className="text-sm">{e.a}</div>
                    <div className="text-xs text-white/40">{e.t}</div>
                  </div>
                </div>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">{e.tag}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="mb-4 text-sm font-medium">Today&apos;s classes</div>
          <div className="space-y-3">
            {[
              { t: "6:00 AM", c: "Barre Sculpt", f: 12, m: 14, i: "Sara" },
              { t: "9:30 AM", c: "Cardio Barre", f: 14, m: 14, i: "Maya" },
              { t: "12:15 PM", c: "Lunch Express", f: 8, m: 14, i: "Natalia" },
              { t: "5:30 PM", c: "Power Hour", f: 13, m: 14, i: "Jess" },
              { t: "7:00 PM", c: "Beginners", f: 9, m: 14, i: "Sara" },
            ].map((c) => (
              <div key={c.t} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3">
                <div>
                  <div className="text-xs text-white/40">{c.t}</div>
                  <div className="text-sm font-medium">{c.c}</div>
                  <div className="text-xs text-white/50">{c.i}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm">
                    <span className={c.f === c.m ? "text-pink-300" : "text-white/80"}>{c.f}</span>
                    <span className="text-white/30"> / {c.m}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full bg-gradient-to-r from-pink-500 to-lime-300"
                      style={{ width: `${(c.f / c.m) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
