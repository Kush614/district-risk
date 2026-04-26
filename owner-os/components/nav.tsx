"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { LayoutDashboard, Camera, Users, Bot, Sparkles } from "lucide-react";

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/scan", label: "AI Scan", icon: Camera },
  { href: "/members", label: "Members", icon: Users },
  { href: "/agent", label: "Agent", icon: Bot },
];

export function Nav() {
  const path = usePathname();
  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-60 flex-col border-r border-white/5 bg-[#0a0a0f]/90 backdrop-blur">
      <div className="flex h-16 items-center gap-2 px-5 border-b border-white/5">
        <div className="relative">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-pink-500 to-lime-300 glow-pink" />
          <Sparkles className="absolute -right-1 -top-1 h-3 w-3 text-lime-300" />
        </div>
        <div>
          <div className="text-sm font-semibold tracking-tight">Owner-OS</div>
          <div className="text-[10px] text-white/40">Wild &amp; The Barre · Pilot</div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {items.map(({ href, label, icon: Icon }) => {
          const active = path === href || (href !== "/" && path?.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-white/[0.06] text-white"
                  : "text-white/60 hover:bg-white/[0.04] hover:text-white"
              )}
            >
              <Icon className={clsx("h-4 w-4", active ? "text-pink-400" : "text-white/40")} />
              <span>{label}</span>
              {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-pink-400" />}
            </Link>
          );
        })}
      </nav>
      <div className="m-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
        <div className="text-[10px] uppercase tracking-wider text-white/40">Live agent</div>
        <div className="mt-1 flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-400" />
          </span>
          <span className="text-xs text-white/80">14 actions today</span>
        </div>
      </div>
    </aside>
  );
}
