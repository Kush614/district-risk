"use client";
import { Languages } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { LANGS } from "@/lib/i18n";

export function LanguageToggle({
  value,
  onChange,
  disabled,
}: {
  value: Lang;
  onChange: (l: Lang) => void;
  disabled?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
      <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/40">
        <Languages className="mr-1 inline h-3 w-3" />
        Language
      </span>
      {LANGS.map((l) => {
        const active = value === l.code;
        return (
          <button
            key={l.code}
            onClick={() => onChange(l.code)}
            disabled={disabled}
            className={`rounded-full px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${
              active
                ? "bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-400/40"
                : "text-white/55 hover:bg-white/[0.04] hover:text-white"
            }`}
            title={l.label}
          >
            {l.native}
          </button>
        );
      })}
    </div>
  );
}
