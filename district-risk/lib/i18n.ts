export type Lang = "en" | "es" | "zh" | "vi";

export const LANGS: { code: Lang; label: string; native: string }[] = [
  { code: "en", label: "English", native: "English" },
  { code: "es", label: "Spanish", native: "Español" },
  { code: "zh", label: "Mandarin", native: "中文" },
  { code: "vi", label: "Vietnamese", native: "Tiếng Việt" },
];

export function langInstruction(lang: Lang | undefined): string {
  if (!lang || lang === "en") return "";
  const targets: Record<Exclude<Lang, "en">, string> = {
    es: "Spanish (Español)",
    zh: "Simplified Chinese (简体中文)",
    vi: "Vietnamese (Tiếng Việt)",
  };
  const target = targets[lang];
  return `\n\nIMPORTANT — TRANSLATE ALL USER-FACING TEXT to ${target}. This includes: summaries, narratives, recommendations, action titles, action details, insights, factor names, factor details, scenario titles, timeline events, line-item names. Use natural, conversational phrasing — not literal word-for-word translation. KEEP IN ENGLISH: enum values like "good"/"warn"/"bad", "Property"/"Operations"/"Documentation", "low"/"med"/"high", "incident"/"response"/"claim"/"payout", icon keys ("fire", "lock", "door", etc.), model identifiers, and ALL JSON keys. Numbers, dollar amounts, percentages, and dates remain numeric.`;
}

export function langSummary(lang: Lang | undefined): string {
  switch (lang) {
    case "es":
      return "Salida en Español";
    case "zh":
      return "输出为中文";
    case "vi":
      return "Đầu ra bằng Tiếng Việt";
    default:
      return "English output";
  }
}
