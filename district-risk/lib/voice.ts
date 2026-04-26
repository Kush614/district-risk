// Global voice playback manager. Only one audio plays across the whole app.
// Solves: multiple SpeakButtons + chat bubble all trying to play simultaneously.
// Browser autoplay policy: we MUST have user activation when audio.play() fires.
// To make that reliable across awaited fetches, we keep a single, mounted-on-first-click
// <audio> element and only set its src after the blob arrives. Modern browsers preserve
// the user-activation token across the awaited fetch as long as the same handler chain
// produced it.

import type { Lang } from "./i18n";

type Status = "idle" | "loading" | "playing";

type VoiceState = {
  owner: string | null;
  status: Status;
};

type Listener = (state: VoiceState) => void;

class VoiceManager {
  private audio: HTMLAudioElement | null = null;
  private currentUrl: string | null = null;
  private inFlight: AbortController | null = null;
  private listeners = new Set<Listener>();
  private state: VoiceState = { owner: null, status: "idle" };

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit(next: Partial<VoiceState>): void {
    this.state = { ...this.state, ...next };
    this.listeners.forEach((l) => l(this.state));
  }

  private ensureAudio(): HTMLAudioElement {
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = "auto";
    }
    return this.audio;
  }

  stop(): void {
    this.inFlight?.abort();
    this.inFlight = null;
    if (this.audio) {
      try {
        this.audio.pause();
        this.audio.currentTime = 0;
      } catch {
        /* not loaded */
      }
    }
    if (this.currentUrl) {
      URL.revokeObjectURL(this.currentUrl);
      this.currentUrl = null;
    }
    this.emit({ owner: null, status: "idle" });
  }

  async play(id: string, text: string, lang: Lang): Promise<void> {
    if (typeof window === "undefined") return;

    // Toggle off if same button re-clicked while busy
    if (this.state.owner === id && this.state.status !== "idle") {
      this.stop();
      return;
    }

    // Stop anything else and reset
    this.stop();

    const trimmed = (text ?? "").trim();
    if (trimmed.length < 2) return;

    // CRITICAL: create the Audio element NOW inside the user-activation tick.
    // This binds user activation so audio.play() is allowed even after the await.
    const audio = this.ensureAudio();

    this.emit({ owner: id, status: "loading" });
    const ctrl = new AbortController();
    this.inFlight = ctrl;

    let blob: Blob;
    try {
      const res = await fetch("/api/voice", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: trimmed.slice(0, 1800), lang }),
        signal: ctrl.signal,
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? `voice ${res.status}`);
      }
      blob = await res.blob();
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") return;
      if (this.state.owner === id) this.emit({ owner: null, status: "idle" });
      throw err;
    }

    // Bail if a newer request displaced us
    if (this.state.owner !== id) return;

    if (this.currentUrl) URL.revokeObjectURL(this.currentUrl);
    const url = URL.createObjectURL(blob);
    this.currentUrl = url;

    audio.onended = () => {
      if (this.state.owner === id) this.emit({ owner: null, status: "idle" });
    };
    audio.onerror = () => {
      if (this.state.owner === id) this.emit({ owner: null, status: "idle" });
    };

    audio.src = url;

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        await playPromise;
      }
    } catch (err) {
      // Autoplay blocked or aborted. Surface a useful message.
      if ((err as { name?: string })?.name === "AbortError") return;
      if (this.state.owner === id) this.emit({ owner: null, status: "idle" });
      const name = (err as { name?: string })?.name ?? "PlayError";
      const msg = (err as { message?: string })?.message ?? "playback blocked";
      throw new Error(`${name}: ${msg}`);
    }

    if (this.state.owner === id) {
      this.emit({ status: "playing" });
    }
  }
}

export const voice = new VoiceManager();
