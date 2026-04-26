"use client";
import { useEffect, useId, useState } from "react";
import { Volume2, VolumeX, Loader2 } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { voice } from "@/lib/voice";

type Status = "idle" | "loading" | "playing";

export function SpeakButton({
  text,
  lang = "en",
  label,
  className,
}: {
  text: string;
  lang?: Lang;
  label?: string;
  className?: string;
}) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  // Subscribe once. Closure captures stable `id` from useId().
  useEffect(() => {
    const unsubscribe = voice.subscribe((s) => {
      setStatus(s.owner === id ? s.status : "idle");
    });
    return unsubscribe;
  }, [id]);

  // Reset error if text or lang changes — fresh attempt should not show old error.
  useEffect(() => {
    setError(null);
  }, [text, lang]);

  const handleClick = async () => {
    setError(null);
    const safeText = (text ?? "").trim();
    if (!safeText) {
      setError("nothing to read");
      return;
    }
    try {
      await voice.play(id, safeText, lang);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "voice error";
      setError(msg);
      // Auto-clear the error after 4s so the button is usable again
      setTimeout(() => setError(null), 4000);
    }
  };

  const Icon = status === "loading" ? Loader2 : status === "playing" ? VolumeX : Volume2;
  const playing = status === "playing";
  const disabled = status === "loading" || !(text ?? "").trim();

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      title={error ?? (playing ? "Stop" : "Listen")}
      type="button"
      className={`group inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-wider transition disabled:opacity-50 ${
        playing
          ? "border-rose-400/40 bg-rose-500/[0.1] text-rose-200 hover:bg-rose-500/[0.18]"
          : "border-cyan-400/30 bg-cyan-400/[0.06] text-cyan-200 hover:bg-cyan-400/[0.12]"
      } ${className ?? ""}`}
    >
      <Icon className={`h-3 w-3 ${status === "loading" ? "animate-spin" : ""}`} />
      {label ?? (playing ? "Stop" : "Listen")}
      {error && <span className="ml-1 text-rose-300 normal-case tracking-normal">· {error}</span>}
    </button>
  );
}

