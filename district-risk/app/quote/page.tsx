"use client";
import { Shell } from "@/components/shell";
import { LanguageToggle } from "@/components/language-toggle";
import { SpeakButton } from "@/components/speak-button";
import { useLang } from "@/lib/lang-context";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  MapPin,
  Sparkles,
  Flame,
  Lock,
  DoorOpen,
  Droplet,
  Eye,
  TrendingDown,
  ShieldCheck,
  ArrowRight,
  Upload,
  Loader2,
  AlertCircle,
} from "lucide-react";

type Factor = {
  id: string;
  iconKey: string;
  label: string;
  status: "good" | "warn" | "bad";
  detail: string;
  premiumDelta: number;
};

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  fire: Flame,
  lock: Lock,
  door: DoorOpen,
  slip: Droplet,
  camera: Eye,
  signage: AlertCircle,
  ada: AlertCircle,
  other: AlertCircle,
};

const mockFactors: Factor[] = [
  { id: "fire", iconKey: "fire", label: "Fire suppression", status: "good", detail: "Sprinkler + extinguisher detected", premiumDelta: -180 },
  { id: "lock", iconKey: "lock", label: "Roll-down security gate", status: "good", detail: "Visible gate · daily lock pattern verified", premiumDelta: -240 },
  { id: "door", iconKey: "door", label: "Egress signage", status: "warn", detail: "Rear exit marked but not illuminated", premiumDelta: 120 },
  { id: "slip", iconKey: "slip", label: "Sidewalk slip risk", status: "bad", detail: "Damaged front-curb tile · ADA exposure", premiumDelta: 380 },
  { id: "vis", iconKey: "camera", label: "Camera coverage", status: "good", detail: "Front + register angles confirmed", premiumDelta: -160 },
];

const stages = [
  "Detecting building structure…",
  "Grading fire-suppression visibility…",
  "Reading egress and signage…",
  "Cross-referencing Oakland permit data…",
  "Pulling 5-yr loss history within 0.3 mi…",
  "Computing readiness score…",
];

export default function QuotePage() {
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [factors, setFactors] = useState<Factor[]>(mockFactors);
  const [score, setScore] = useState(78);
  const [summary, setSummary] = useState("Solid Class A retail risk; one ADA exposure to address before next renewal.");
  const [usedRealAI, setUsedRealAI] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [reasoning, setReasoning] = useState("");
  const { lang, setLang } = useLang();
  const fileRef = useRef<HTMLInputElement>(null);

  const streamReasoning = async (payload: { business_name?: string; address?: string; business_type?: string }) => {
    setReasoning("");
    try {
      const res = await fetch("/api/underwrite-stream", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload, lang }),
      });
      if (!res.ok || !res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setReasoning((r) => r + chunk);
      }
    } catch {
      /* ignore */
    }
  };

  const start = async () => {
    setPhase("scanning");
    setProgress(0);
    setStage(0);
    setReasoning("");

    const payload = {
      business_name: "Oakland Bagels",
      address: "2348 Telegraph Ave, Oakland CA 94612",
      business_type: "Class A retail · bagel shop · 1,420 sqft",
      lang,
    };

    // Kick off streaming reasoning in parallel — visible while structured grading runs.
    streamReasoning(payload);

    let p = 0;
    const id = setInterval(() => {
      p = Math.min(p + 2, 92);
      setProgress(p);
      setStage(Math.min(stages.length - 1, Math.floor((p / 100) * stages.length)));
    }, 100);

    try {
      const res = await fetch("/api/grade-storefront", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        overall_score: number;
        summary: string;
        factors: { name: string; icon: string; status: "good" | "warn" | "bad"; detail: string; premium_delta: number }[];
        error?: string;
      };
      clearInterval(id);
      setProgress(100);
      setStage(stages.length - 1);

      if (data.error) {
        // fall back to seeded mock so the demo never breaks
        setFactors(mockFactors);
        setScore(78);
        setSummary("Set IONROUTER_API_KEY in .env.local for live grading. Showing seeded sample.");
        setUsedRealAI(false);
      } else {
        setScore(data.overall_score);
        setSummary(data.summary);
        setFactors(
          data.factors.map((f, i) => ({
            id: `f${i}`,
            iconKey: f.icon || "other",
            label: f.name,
            status: f.status,
            detail: f.detail,
            premiumDelta: f.premium_delta,
          }))
        );
        setUsedRealAI(true);
      }
      setPhase("done");
    } catch {
      clearInterval(id);
      setProgress(100);
      setFactors(mockFactors);
      setScore(78);
      setUsedRealAI(false);
      setPhase("done");
    }
  };

  const handleFile = async (file: File) => {
    setPhase("scanning");
    setProgress(0);
    setStage(0);
    setReasoning("");
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setUploadedPreview(dataUrl);
      const base64 = dataUrl.split(",")[1];
      const media_type = file.type || "image/jpeg";

      // Stream reasoning in parallel for the cinematic feel
      streamReasoning({
        business_name: "Storefront from photo upload",
        address: "Oakland, CA",
        business_type: `${file.type} · uploaded ${file.name}`,
      });

      // animate progress while we wait for Claude
      let p = 0;
      const id = setInterval(() => {
        p = Math.min(p + 2, 92);
        setProgress(p);
        setStage(Math.min(stages.length - 1, Math.floor((p / 100) * stages.length)));
      }, 120);

      try {
        const res = await fetch("/api/grade-storefront", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ image_base64: base64, media_type, lang }),
        });
        const data = (await res.json()) as {
          overall_score: number;
          summary: string;
          factors: { name: string; icon: string; status: "good" | "warn" | "bad"; detail: string; premium_delta: number }[];
          fallback: boolean;
        };
        clearInterval(id);
        setProgress(100);
        setStage(stages.length - 1);
        setScore(data.overall_score);
        setSummary(data.summary);
        setFactors(
          data.factors.map((f, i) => ({
            id: `f${i}`,
            iconKey: f.icon || "other",
            label: f.name,
            status: f.status,
            detail: f.detail,
            premiumDelta: f.premium_delta,
          }))
        );
        setUsedRealAI(!data.fallback);
        setPhase("done");
      } catch {
        clearInterval(id);
        setPhase("done");
      }
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setPhase("idle");
    setProgress(0);
    setStage(0);
    setUploadedPreview(null);
    setFactors(mockFactors);
    setScore(78);
    setUsedRealAI(false);
  };

  const baseline = 5100;
  const adjusted = baseline + factors.reduce((acc, f) => acc + f.premiumDelta, 0);

  return (
    <Shell>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-white/40">Photo Quote</div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">
            Quote a storefront in <span className="gradient-text">90 seconds.</span>
          </h1>
          <p className="mt-2 text-white/60">
            Demo address: <span className="text-cyan-300">2348 Telegraph Ave, Oakland, CA</span> · Bagel shop · Class A retail
          </p>
        </div>
        <LanguageToggle value={lang} onChange={setLang} disabled={phase === "scanning"} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Photo column */}
        <div className="glass relative overflow-hidden rounded-2xl p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 text-cyan-300" />
              <span className="font-medium">Storefront photo · Telegraph & 24th</span>
            </div>
            {phase === "done" && (
              <button onClick={reset} className="rounded-md border border-white/10 px-2 py-1 text-xs text-white/60">
                Re-scan
              </button>
            )}
          </div>

          {/* Storefront mock or uploaded photo */}
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-black">
            {uploadedPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={uploadedPreview} alt="storefront" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <>
                {/* sky */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-950" />
                {/* sidewalk */}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-slate-600 to-slate-700" />
                {/* curb tile damage */}
                <div className="absolute bottom-4 left-1/4 h-3 w-24 rounded bg-rose-500/30" />
                {/* storefront body */}
                <div className="absolute inset-x-12 top-10 bottom-1/3 rounded-md border-2 border-slate-500/50 bg-slate-800/70">
                  <div className="absolute inset-x-0 top-3 text-center text-[11px] font-bold uppercase tracking-[0.3em] text-amber-200">
                    Oakland Bagels
                  </div>
                  <div className="absolute inset-x-6 top-12 bottom-3 rounded bg-gradient-to-b from-amber-200/30 via-amber-300/15 to-amber-100/5" />
                  <div className="absolute inset-x-2 bottom-1 h-1 rounded bg-slate-400/60" />
                  <div className="absolute right-8 bottom-3 top-12 w-10 rounded-sm bg-slate-700/80 border border-slate-500/40" />
                </div>
              </>
            )}

            {/* scan line */}
            <AnimatePresence>
              {phase === "scanning" && (
                <motion.div
                  initial={{ y: "-10%" }}
                  animate={{ y: "110%" }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-300 to-transparent"
                  style={{ boxShadow: "0 0 24px #22d3ee" }}
                />
              )}
            </AnimatePresence>

            {/* annotation chips appear after each stage */}
            {phase !== "idle" &&
              factors.map((f, i) => {
                const visible = phase === "done" || progress > (i + 1) * (100 / factors.length);
                if (!visible) return null;
                const positions = ["10%", "65%", "75%", "32%", "20%", "50%", "82%"];
                const tops = ["28%", "32%", "78%", "82%", "20%", "55%", "60%"];
                const colorBg = f.status === "good" ? "bg-emerald-500/25 border-emerald-300/50 text-emerald-200" : f.status === "warn" ? "bg-amber-500/25 border-amber-300/50 text-amber-200" : "bg-rose-500/25 border-rose-300/50 text-rose-200";
                const Icon = ICONS[f.iconKey] ?? AlertCircle;
                return (
                  <motion.div
                    key={f.id}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`absolute flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] backdrop-blur-sm ${colorBg}`}
                    style={{ left: positions[i % positions.length], top: tops[i % tops.length] }}
                  >
                    <Icon className="h-3 w-3" />
                    {f.label}
                  </motion.div>
                );
              })}

            {/* corner brackets */}
            {[
              "left-3 top-3 border-l-2 border-t-2",
              "right-3 top-3 border-r-2 border-t-2",
              "left-3 bottom-3 border-l-2 border-b-2",
              "right-3 bottom-3 border-r-2 border-b-2",
            ].map((cls) => (
              <div key={cls} className={`absolute h-6 w-6 border-cyan-300 ${cls}`} />
            ))}
          </div>

          {/* Controls */}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          <div className="mt-4 flex items-center gap-3">
            {phase === "idle" && (
              <>
                <button
                  onClick={start}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#050810] glow-cyan"
                >
                  <Sparkles className="h-4 w-4" /> Grade Oakland Bagels (live LLM)
                </button>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/[0.06] px-5 py-2.5 text-sm font-medium text-cyan-200"
                >
                  <Upload className="h-4 w-4" /> Upload your storefront photo (vision)
                </button>
              </>
            )}
            {phase === "scanning" && (
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-cyan-200">{stages[stage]}</span>
                  <span className="text-white/50">{progress}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
            {phase === "done" && (
              <button
                onClick={reset}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#050810] glow-cyan"
              >
                <Camera className="h-4 w-4" /> Scan another storefront
              </button>
            )}
          </div>
        </div>

        {/* Score column */}
        <div className="space-y-4 lg:col-span-2">
          {/* Score card */}
          <div className="glass relative overflow-hidden rounded-2xl p-6">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-wider text-cyan-300">Insurance Readiness Score</span>
              {phase === "done" && (
                <span className={usedRealAI ? "text-lime-300" : "text-amber-300"}>
                  {usedRealAI
                    ? uploadedPreview
                      ? "live · Qwen3.5-VL via IonRouter"
                      : "live · GLM-5 via IonRouter"
                    : "seeded sample"}
                </span>
              )}
            </div>
            <div className="mt-2 flex items-end gap-2">
              <motion.div
                key={`${phase}-${score}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-6xl font-semibold gradient-text"
              >
                {phase === "done" ? score : phase === "scanning" ? Math.floor(progress * (score / 100)) : "—"}
              </motion.div>
              {phase === "done" && (
                <div className="pb-2 text-xs text-emerald-300">+{Math.max(0, score - 66)} vs no-mitigation</div>
              )}
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/5">
              <motion.div
                animate={{ width: phase === "done" ? `${score}%` : `${progress * (score / 100)}%` }}
                transition={{ duration: 0.6 }}
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
              />
            </div>
            <div className="mt-3 flex justify-between text-[10px] text-white/40">
              <span>0 · uninsurable</span>
              <span>100 · preferred</span>
            </div>
            {phase === "done" && (
              <div className="mt-4 rounded-lg border border-white/5 bg-white/[0.02] p-3 text-xs text-white/70">
                {summary}
              </div>
            )}
          </div>

          {/* Premium */}
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
            <div className="text-xs text-white/50">Estimated annual premium</div>
            <div className="mt-1 flex items-end gap-2">
              <div className="text-4xl font-semibold">
                {phase === "done" ? `$${adjusted.toLocaleString()}` : "—"}
              </div>
              {phase === "done" && (
                <div className="pb-1 inline-flex items-center gap-1 text-xs text-emerald-300">
                  <TrendingDown className="h-3 w-3" /> ${(baseline - adjusted).toLocaleString()} saved
                </div>
              )}
            </div>
            <div className="mt-1 text-xs text-white/40">vs. unmitigated baseline of ${baseline.toLocaleString()}</div>
          </div>

          {/* Bind CTA */}
          {phase === "done" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 p-6"
            >
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <ShieldCheck className="h-4 w-4" /> READY TO BIND · DISTRICT COVER
              </div>
              <div className="mt-2 text-sm">
                You qualify for District Cover&apos;s commercial GL + property bundle. Bind in 1 click and start mitigating — every step lowers your renewal premium.
              </div>
              <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-semibold text-[#050810]">
                Bind policy <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Streaming reasoning */}
      {(phase === "scanning" || phase === "done") && reasoning && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.04] p-6"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Underwriter notes · streaming
            </div>
            <div className="flex items-center gap-3 text-[10px] text-white/50">
              {phase === "done" && reasoning && (
                <SpeakButton text={reasoning} lang={lang} label="Hear it read" />
              )}
              {phase === "scanning" ? (
                <>
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-400" />
                  </span>
                  thinking…
                </>
              ) : (
                <span className="text-emerald-300">complete</span>
              )}
            </div>
          </div>
          <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-white/85">
            {reasoning}
            {phase === "scanning" && (
              <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-cyan-300 align-middle" />
            )}
          </div>
        </motion.div>
      )}

      {/* Factor breakdown */}
      {phase === "done" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
          <div className="mb-3 text-sm font-medium">What raised or lowered your premium</div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {factors.map((f) => {
              const Icon = ICONS[f.iconKey] ?? AlertCircle;
              return (
                <div
                  key={f.id}
                  className={`rounded-xl border p-4 ${
                    f.status === "good"
                      ? "border-emerald-400/20 bg-emerald-500/[0.04]"
                      : f.status === "warn"
                      ? "border-amber-400/20 bg-amber-500/[0.04]"
                      : "border-rose-400/20 bg-rose-500/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${f.status === "good" ? "text-emerald-300" : f.status === "warn" ? "text-amber-300" : "text-rose-300"}`} />
                      <span className="text-sm font-medium">{f.label}</span>
                    </div>
                    <span className={`text-sm font-semibold ${f.premiumDelta < 0 ? "text-emerald-300" : "text-rose-300"}`}>
                      {f.premiumDelta < 0 ? `−$${Math.abs(f.premiumDelta)}` : `+$${f.premiumDelta}`}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-white/60">{f.detail}</div>
                  {f.status !== "good" && (
                    <button className="mt-3 inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200">
                      See fix <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </Shell>
  );
}
