import type { CodeCase } from "./types";

// Oakland Open Data Portal (Socrata). Public, no key needed for low volume.
// Many useful datasets exist; this fetcher tries a known endpoint and degrades gracefully.
// You can override with OAKLAND_DATASET_URL in .env.local once you confirm a stable resource.
//
// Default: 311 service requests (Socrata-pattern), filtered for code-compliance-ish requests.
// If the default 404s or schema differs, set OAKLAND_DATASET_URL to the resource you want.

const DEFAULT_URL =
  "https://data.oaklandca.gov/resource/quth-gb8e.json?$limit=20&$order=datetimeinit DESC";

type Soda311 = {
  service_request_id?: string;
  description?: string;
  status_description?: string;
  status?: string;
  street_address?: string;
  address?: string;
  datetimeinit?: string;
  date_opened?: string;
  request_type?: string;
  category?: string;
};

export async function fetchCodeViolations(): Promise<CodeCase[]> {
  const url = process.env.OAKLAND_DATASET_URL ?? DEFAULT_URL;
  const res = await fetch(url, {
    next: { revalidate: 300 },
    headers: { "User-Agent": "district-risk-hackathon" },
  });
  if (!res.ok) throw new Error(`Oakland ${res.status}`);
  const rows = (await res.json()) as Soda311[];
  return rows.slice(0, 12).map((r, i) => ({
    id: r.service_request_id ?? `oak-${i}`,
    address: r.street_address ?? r.address ?? "Oakland, CA",
    case_type: r.request_type ?? r.category ?? "Service request",
    status: r.status_description ?? r.status ?? "open",
    opened: r.datetimeinit ?? r.date_opened ?? new Date().toISOString(),
    description: r.description ?? "",
  }));
}
