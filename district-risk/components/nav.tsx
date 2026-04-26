"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  Camera,
  Gauge,
  ListChecks,
  FileText,
  Shield,
  Map as MapIcon,
  Building2,
  Zap,
  Network,
} from "lucide-react";

const SMB = [
  { href: "/quote", label: "Photo quote", icon: Camera },
  { href: "/dashboard", label: "Readiness", icon: Gauge },
  { href: "/plan", label: "Action plan", icon: ListChecks },
  { href: "/simulate", label: "What-if simulator", icon: Zap },
];

const MGA = [
  { href: "/ontology", label: "Risk ontology", icon: Network },
  { href: "/map", label: "Risk map", icon: MapIcon },
  { href: "/portfolio", label: "Portfolio", icon: Building2 },
  { href: "/broker", label: "Underwriting packet", icon: FileText },
];

export function Nav() {
  const path = usePathname();
  const item = ({ href, label, icon: Icon }: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) => {
    const active = path === href || path?.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        className={clsx(
          "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
          active ? "bg-white/[0.06] text-white" : "text-white/60 hover:bg-white/[0.04] hover:text-white"
        )}
      >
        <Icon className={clsx("h-4 w-4", active ? "text-cyan-300" : "text-white/40")} />
        <span>{label}</span>
        {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300" />}
      </Link>
    );
  };

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-60 flex-col border-r border-white/5 bg-[#050810]/95 backdrop-blur">
      <div className="flex h-16 items-center gap-2 px-5 border-b border-white/5">
        <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-emerald-400 glow-cyan">
          <Shield className="h-4 w-4 text-[#050810]" />
        </div>
        <div>
          <div className="text-sm font-semibold tracking-tight">District Risk</div>
          <div className="text-[10px] text-white/40">For District Cover</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        <div className="px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-white/30">SMB-facing</div>
        <div className="space-y-1">{SMB.map(item)}</div>
        <div className="mt-4 px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-white/30">MGA control room</div>
        <div className="space-y-1">{MGA.map(item)}</div>
      </nav>

      <div className="m-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
        <div className="text-[10px] uppercase tracking-wider text-white/40">Continuous policy</div>
        <div className="mt-1 flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="text-xs text-white/80">247 policies bound</span>
        </div>
      </div>
    </aside>
  );
}
