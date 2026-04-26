import type { Lang } from "@/lib/i18n";

export const runtime = "nodejs";
export const maxDuration = 60;

// Per-character soft cap to keep TTS latency snappy on free tier.
const MAX_CHARS = 1800;

const DEFAULT_VOICE_ID = process.env.ELEVENLABS_VOICE_ID ?? "EXAVITQu4vr4xnSDxMaL"; // Sarah
const MODEL = process.env.ELEVENLABS_MODEL ?? "eleven_turbo_v2_5";

const LANG_CODE: Record<Lang, string | undefined> = {
  en: undefined, // model auto-detects, no need to pin
  es: "es",
  zh: "zh",
  vi: "vi",
};

export async function POST(req: Request) {
  let body: { text?: string; lang?: Lang; voice_id?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  if (!process.env.ELEVENLABS_API_KEY) {
    return Response.json(
      { error: "Set ELEVENLABS_API_KEY in .env.local for voice." },
      { status: 503 }
    );
  }

  const text = (body.text ?? "").trim().slice(0, MAX_CHARS);
  if (!text) {
    return Response.json({ error: "empty text" }, { status: 400 });
  }

  const voiceId = body.voice_id ?? DEFAULT_VOICE_ID;
  const langCode = LANG_CODE[body.lang ?? "en"];

  const upstream = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`,
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "content-type": "application/json",
        accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: MODEL,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.2,
          use_speaker_boost: true,
        },
        ...(langCode ? { language_code: langCode } : {}),
      }),
    }
  );

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => "");
    return Response.json(
      { error: `elevenlabs ${upstream.status}`, detail: detail.slice(0, 400) },
      { status: 502 }
    );
  }

  // Pipe the audio stream straight through.
  return new Response(upstream.body, {
    headers: {
      "content-type": "audio/mpeg",
      "cache-control": "no-store",
    },
  });
}
