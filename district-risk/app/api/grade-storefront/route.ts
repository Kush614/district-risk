import { chatJSON, visionJSON, hasKey, VISION_MODEL, TEXT_MODEL } from "@/lib/llm";
import { langInstruction, type Lang } from "@/lib/i18n";

export const runtime = "nodejs";
export const maxDuration = 60;

type Factor = {
  name: string;
  icon: "fire" | "lock" | "door" | "slip" | "camera" | "signage" | "ada" | "other";
  status: "good" | "warn" | "bad";
  detail: string;
  premium_delta: number;
};

type Grading = {
  overall_score: number;
  summary: string;
  factors: Factor[];
};

const SYSTEM = `You are an underwriting AI for District Cover, a commercial-property MGA writing small businesses in Oakland, San Francisco, and San Jose. You grade urban storefronts on insurability factors visible from a single photo or business description.

Be concrete. Only call out factors you can actually justify. If unclear, mark "warn" rather than guessing. Premium deltas should reflect realistic underwriting impact for a typical retail/F&B SMB (commercial GL + property bundle, baseline ~$5,000/yr).

Return JSON with this exact shape:
{
  "overall_score": <integer 0-100, where 70+ is preferred>,
  "summary": "<one sentence assessment>",
  "factors": [
    {
      "name": "<short label>",
      "icon": "<one of: fire, lock, door, slip, camera, signage, ada, other>",
      "status": "<good | warn | bad>",
      "detail": "<one sentence observation>",
      "premium_delta": <integer USD, negative = savings>
    },
    ... 5-7 factors total
  ]
}`;

export async function POST(req: Request) {
  let body: {
    image_base64?: string;
    media_type?: string;
    business_name?: string;
    address?: string;
    business_type?: string;
    lang?: Lang;
  };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  if (!hasKey()) {
    return Response.json(
      { error: "Set IONROUTER_API_KEY in .env.local to grade storefronts." },
      { status: 503 }
    );
  }

  const { image_base64, media_type, business_name, address, business_type, lang } = body;
  const sysPrompt = SYSTEM + langInstruction(lang);
  const startedAt = Date.now();

  try {
    let grading: Grading;
    let modelUsed: string;

    if (image_base64) {
      grading = await visionJSON<Grading>({
        system: sysPrompt,
        user: `Grade this storefront for District Cover commercial GL + property. Identify fire suppression, security/access control, egress, signage, sidewalk hazards, camera coverage, ADA exposures.${
          business_name ? ` Business: ${business_name}.` : ""
        }${address ? ` Address: ${address}.` : ""}`,
        imageBase64: image_base64,
        mediaType: media_type || "image/jpeg",
      });
      modelUsed = VISION_MODEL;
    } else {
      grading = await chatJSON<Grading>({
        system: sysPrompt,
        user: `No photo provided — grade based on business description.
Business: ${business_name ?? "Oakland Bagels"}
Address: ${address ?? "2348 Telegraph Ave, Oakland CA 94612"}
Type: ${business_type ?? "Class A retail · bagel shop · 1,420 sqft"}

Generate a realistic but specific underwriting grade with 5-7 factors typical of this kind of urban Oakland storefront. Don't be generic — be specific about what an underwriter would notice.`,
      });
      modelUsed = TEXT_MODEL;
    }

    return Response.json({
      ...grading,
      fallback: false,
      model: modelUsed,
      latency_ms: Date.now() - startedAt,
    });
  } catch (err) {
    return Response.json(
      {
        error: err instanceof Error ? err.message : "llm call failed",
      },
      { status: 502 }
    );
  }
}
