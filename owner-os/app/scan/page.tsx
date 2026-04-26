"use client";
import { Shell } from "@/components/shell";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Upload, Sparkles, Check, ShoppingCart, RefreshCcw, Eye } from "lucide-react";

type Detected = {
  name: string;
  sku: string;
  shelf: number;
  par: number;
  needsReorder: boolean;
  price: number;
};

const mockShelf: Detected[] = [
  { name: "Lulu resistance bands · light", sku: "WTB-RB-L", shelf: 4, par: 24, needsReorder: true, price: 12.99 },
  { name: "Lulu resistance bands · medium", sku: "WTB-RB-M", shelf: 9, par: 24, needsReorder: true, price: 12.99 },
  { name: "Pilates ball 9\"", sku: "WTB-PB-09", shelf: 18, par: 20, needsReorder: false, price: 18.50 },
  { name: "Branded grip socks · S", sku: "WTB-GS-S", shelf: 6, par: 18, needsReorder: true, price: 14.00 },
  { name: "Branded grip socks · M", sku: "WTB-GS-M", shelf: 22, par: 18, needsReorder: false, price: 14.00 },
  { name: "Studio water bottle", sku: "WTB-WB-01", shelf: 31, par: 30, needsReorder: false, price: 22.00 },
];

export default function ScanPage() {
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [progress, setProgress] = useState(0);

  const startScan = () => {
    setPhase("scanning");
    setProgress(0);
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(id);
          setPhase("done");
          return 100;
        }
        return p + 4;
      });
    }, 60);
  };

  const reset = () => {
    setPhase("idle");
    setProgress(0);
  };

  return (
    <Shell>
      <div className="mb-8">
        <div className="text-xs uppercase tracking-[0.2em] text-white/40">AI Inventory Scan</div>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">
          Point your camera at the shelf.{" "}
          <span className="gradient-text">We do the rest.</span>
        </h1>
        <p className="mt-2 text-white/60">Every Wild &amp; The Barre SKU, counted in 4 seconds. Reorders auto-fire when stock dips below predicted demand.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Camera panel */}
        <div className="glass relative overflow-hidden rounded-2xl p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <Camera className="h-4 w-4 text-pink-300" />
              <span className="font-medium">Front retail wall · iPhone 15</span>
            </div>
            {phase === "done" && (
              <button onClick={reset} className="flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-xs text-white/60">
                <RefreshCcw className="h-3 w-3" /> Reset
              </button>
            )}
          </div>

          {/* Mock viewfinder */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-black">
            {/* fake shelf rendering using pure CSS */}
            <div className="absolute inset-0 bg-gradient-to-b from-zinc-800 via-zinc-900 to-black" />
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="absolute left-0 right-0" style={{ top: `${15 + row * 22}%`, height: "18%" }}>
                <div className="absolute inset-x-4 inset-y-2 rounded bg-gradient-to-r from-pink-500/10 via-lime-300/5 to-pink-500/10" />
                <div className="absolute -bottom-1 left-2 right-2 h-1.5 rounded bg-zinc-700/60" />
                <div className="flex h-full items-center gap-2 px-6">
                  {Array.from({ length: 6 + row }).map((_, i) => (
                    <div
                      key={i}
                      className="h-[70%] rounded-sm"
                      style={{
                        flex: 1,
                        background:
                          i % 3 === 0
                            ? "linear-gradient(180deg,#ec4899,#831843)"
                            : i % 3 === 1
                            ? "linear-gradient(180deg,#d4fb59,#65a30d)"
                            : "linear-gradient(180deg,#a78bfa,#4c1d95)",
                        opacity: 0.85,
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}

            {/* scanning overlay */}
            <AnimatePresence>
              {phase === "scanning" && (
                <>
                  <motion.div
                    initial={{ y: "-10%" }}
                    animate={{ y: "110%" }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-lime-300 to-transparent"
                    style={{ boxShadow: "0 0 24px #d4fb59" }}
                  />
                  {mockShelf.slice(0, Math.floor((progress / 100) * mockShelf.length)).map((d, i) => (
                    <motion.div
                      key={d.sku}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="absolute flex items-center gap-1 rounded border border-lime-300/60 bg-black/60 px-1.5 py-0.5 text-[10px] text-lime-200 backdrop-blur"
                      style={{
                        left: `${10 + (i * 13) % 60}%`,
                        top: `${20 + (i * 19) % 60}%`,
                      }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-lime-300" /> {d.sku}
                    </motion.div>
                  ))}
                </>
              )}
            </AnimatePresence>

            {phase === "done" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
              >
                <div className="flex h-full flex-col items-center justify-center">
                  <div className="rounded-full bg-lime-300/20 p-4">
                    <Check className="h-8 w-8 text-lime-300" />
                  </div>
                  <div className="mt-3 text-lg font-medium">Scan complete</div>
                  <div className="text-sm text-white/60">6 SKUs detected · 3 below par</div>
                </div>
              </motion.div>
            )}

            {/* corner brackets */}
            {[
              "left-3 top-3 border-l-2 border-t-2",
              "right-3 top-3 border-r-2 border-t-2",
              "left-3 bottom-3 border-l-2 border-b-2",
              "right-3 bottom-3 border-r-2 border-b-2",
            ].map((cls) => (
              <div key={cls} className={`absolute h-6 w-6 border-pink-400 ${cls}`} />
            ))}
          </div>

          {/* Controls */}
          <div className="mt-4 flex items-center gap-3">
            {phase === "idle" && (
              <>
                <button
                  onClick={startScan}
                  className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-5 py-2.5 text-sm font-medium glow-pink"
                >
                  <Sparkles className="h-4 w-4" /> Run AI scan
                </button>
                <button className="flex items-center gap-2 rounded-full border border-white/10 px-5 py-2.5 text-sm text-white/70">
                  <Upload className="h-4 w-4" /> Upload photo
                </button>
              </>
            )}
            {phase === "scanning" && (
              <div className="flex flex-1 items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full rounded-full bg-gradient-to-r from-pink-500 to-lime-300" style={{ width: `${progress}%` }} />
                </div>
                <span className="text-xs text-white/60">Detecting SKUs · {progress}%</span>
              </div>
            )}
            {phase === "done" && (
              <button
                onClick={reset}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-pink-400 px-5 py-2.5 text-sm font-medium glow-pink"
              >
                <Camera className="h-4 w-4" /> Scan another shelf
              </button>
            )}
          </div>
        </div>

        {/* Detection panel */}
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm font-medium">Detected SKUs</div>
            <div className="rounded-full bg-lime-300/10 px-2 py-0.5 text-[10px] text-lime-300">
              {phase === "done" ? `${mockShelf.length} found` : phase === "scanning" ? "scanning" : "ready"}
            </div>
          </div>

          {phase === "idle" && (
            <div className="flex h-72 flex-col items-center justify-center text-center text-sm text-white/40">
              <Eye className="mb-3 h-6 w-6" />
              Point a phone at any shelf.<br />
              No barcode required.
            </div>
          )}

          {(phase === "scanning" || phase === "done") && (
            <div className="space-y-2">
              {mockShelf.map((d, i) => {
                const visible = phase === "done" || i < Math.floor((progress / 100) * mockShelf.length);
                return (
                  <motion.div
                    key={d.sku}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: visible ? 1 : 0.2, y: 0 }}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3 text-sm"
                  >
                    <div>
                      <div className="font-medium">{d.name}</div>
                      <div className="text-xs text-white/40">{d.sku} · ${d.price.toFixed(2)}</div>
                    </div>
                    <div className="text-right">
                      <div className={d.needsReorder ? "text-pink-300" : "text-white/80"}>
                        {d.shelf} <span className="text-white/30">/ {d.par}</span>
                      </div>
                      {d.needsReorder && <div className="text-[10px] uppercase tracking-wider text-pink-300">below par</div>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {phase === "done" && (
            <div className="mt-5 rounded-xl border border-pink-400/20 bg-pink-500/[0.07] p-4">
              <div className="flex items-center gap-2 text-xs text-pink-300">
                <ShoppingCart className="h-3.5 w-3.5" /> 1-CLICK REORDER · 3 ITEMS · $562.34
              </div>
              <div className="mt-1 text-sm">Send to Lululemon, Bandier &amp; Stance</div>
              <button className="mt-3 w-full rounded-md bg-pink-500 px-3 py-2 text-sm font-medium text-white">Approve &amp; send</button>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
