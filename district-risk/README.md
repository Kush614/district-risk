# District Risk

**Quote a storefront from one photo. Every mitigation step locks in for your next renewal.**
Track 2 submission · Plug & Play SMB Innovation Sprint · powered by **District Cover** (commercial MGA).

## What it does

Continuous-underwriting commercial insurance for urban SMBs (Oakland / SF / San Jose):

- Photo → AI vision grades fire, security, exits, signage, sidewalk hazards in 4 seconds.
- Outputs a 0–100 **Insurance Readiness Score** with the exact factors moving premium.
- AI re-scans monthly to verify mitigation; the **policy re-rates at annual renewal** based on cumulative completed steps.
- Auto-generates an **underwriter-ready packet** for District Cover or any carrier — the single largest unblocker per the Track 2 brief.

## Run locally (Windows)

```bash
cd E:\urban\district-risk
npm install
npm run dev
```

Opens on http://localhost:3001

> Runs on port 3001 so you can run Owner-OS (port 3000) at the same time.

### Required: IonRouter API key (real LLM data, no mocks)

Every grade, plan, and packet in this app is generated live by **IonRouter** — no mocks. Create `.env.local`:

```ini
IONROUTER_API_KEY=sk-your-key
# Optional overrides:
# IONROUTER_BASE_URL=https://api.ionrouter.io/v1
# IONROUTER_TEXT_MODEL=glm-5
# IONROUTER_VISION_MODEL=qwen3.5-122b-a10b
```

### Voice — multilingual TTS via ElevenLabs

`/quote`, `/simulate`, and `/plan` each have a "🔊 Listen" pill that reads the AI's output aloud — in the currently selected language. Powered by **ElevenLabs Turbo v2.5** with the *Sarah* voice (mature, reassuring, confident — picked deliberately to sound like a real underwriter). 32 languages supported by the model; we expose 4.

Architecture:
- `POST /api/voice` — server proxy that pipes the audio stream from ElevenLabs straight to the client. No buffering, no double-trip.
- `<SpeakButton text="..." lang="..." />` — client component, blob-loads the MP3 and plays via `Audio()`. Toggle to stop mid-playback.

Add `ELEVENLABS_API_KEY` to `.env.local` to enable. Override voice with `ELEVENLABS_VOICE_ID`. ~$0.30/1k chars on free tier; a full demo session burns roughly nothing.

### Multilingual support

`/quote`, `/plan`, and `/simulate` each have a language pill (English · Español · 中文 · Tiếng Việt) that re-issues the LLM call with a translation directive. All user-facing prose (summaries, narratives, recommendations, factor details, action titles, hour-by-hour timelines) translates; JSON keys, enum values (`good`/`warn`/`bad`, `Property`/`Operations`/`Documentation`, `low`/`med`/`high`), icon keys, and numbers stay canonical. This directly addresses the brief's call-out: *"Especially important for first-time or non-English-speaking business owners."*

### Live AI features

Every AI surface in this app calls IonRouter live — no mocks, no canned data.

| Feature | Endpoint | Model | What it does |
|---|---|---|---|
| `/quote` *Grade* button | `/api/grade-storefront` (text mode) | `glm-5` | Structured JSON grade from a business description. |
| `/quote` *Upload photo* button | `/api/grade-storefront` (vision) | `qwen3.5-122b-a10b` | Vision model grades the actual photo. |
| `/quote` streaming reasoning panel | `/api/underwrite-stream` | `glm-5` (streaming) | Streams the underwriter's thinking token-by-token in real time. |
| `/plan` | `/api/action-plan` | `glm-5` | Prioritized 5-7 step action plan. |
| `/simulate` | `/api/simulate` | `glm-5` | Hour-by-hour claim simulation + coverage gap analysis. |
| `/map` | `/api/map` | `glm-5` | 28 business markers + heat zones for Oakland risk map. |
| `/portfolio` | `/api/portfolio` | `glm-5` | Full MGA book: GWP, loss ratio, top risks, bindings, alerts. |
| `/ontology` graph | `/api/ontology` | `glm-5` | Generates ~45 nodes (policies, properties, owners, claims, neighborhoods, weather, inspectors) + ~60 edges + cross-cluster insight. |
| `/ontology` cascade | `/api/concentration` | `glm-5` | Given peril + location + ontology, returns affected nodes, projected exposure, full reinsurance cession-layer math, hour-by-hour timeline. |

Without a key, every endpoint returns `503` and the UI shows the error.

### Real-time public-data signals (no API key needed)

`/portfolio` and `/ontology` show a live "Signals" strip pulling from **four public APIs**, refreshed server-side every 60s and on the client every 30s:

| Source | What | URL |
|---|---|---|
| **USGS** | California earthquakes ≥ M2.5, last 24h | https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson |
| **NWS** | Active weather alerts for downtown Oakland | https://api.weather.gov/alerts/active?point=37.8044,-122.2712 |
| **Oakland Open Data** | Recent 311 service requests | https://data.oaklandca.gov/resource/quth-gb8e.json |
| **NIFC** | Active California wildfires (acres, % contained, county) | https://services3.arcgis.com/.../WFIGS_Incident_Locations_Current |

Aggregator route: `GET /api/live-feed` — fans out in parallel, 60s server-side ISR, returns a `sources[]` array showing which feeds responded and how fast.

### Real Oakland businesses on `/map` (OpenStreetMap)

`/api/map` first pulls **real Oakland businesses** from the OpenStreetMap Overpass API (named restaurants, cafes, bars, bakeries, retail, fitness studios — bbox covers Telegraph corridor, Lake Merritt, Jack London Sq, Old Oakland, Uptown). Then passes them to the LLM for underwriting enrichment (score, premium, policy status, recent events).

The `/map` page header shows a **"real businesses · OpenStreetMap"** badge when the OSM fetch succeeded, **"synthesized · LLM"** if it fell back. Names like *Sante Adairius Rustic Ales*, *Delah Coffee*, *Off the Hook Seafood* are actual Oakland storefronts.

No API key needed. Cached server-side for 1 hour. Override URL: `OSM_OVERPASS_URL=...`

Override Oakland dataset via env: `OAKLAND_DATASET_URL=https://data.oaklandca.gov/resource/<id>.json?$limit=20`

## 💬 Helper chatbot — pinned bottom-right on every page

A floating assistant available on every route. Click the bubble in the bottom-right corner — a 400×600 panel slides in with:

- **6 pinned starter questions** in the active language ("What's a Readiness Score?", "How can I lower my premium?", "Do I need cyber coverage?", "Coverage gap basics", "Renewal checklist", "GL vs BPP?")
- **4-language toggle** built into the chat header (EN · ES · 中 · VI)
- **Streaming responses** from `gpt-oss-120b` via IonRouter — tokens appear as they generate
- **Voice replies toggle** — flip the speaker icon and Sarah reads each response aloud via ElevenLabs
- **Clear / collapse** controls

The system prompt scopes the assistant to District Cover's domain: Readiness Score factors, premium calculation, common coverage gaps, renewal docs, plain-English insurance terminology, urban-storefront mitigation steps. It declines gracefully on out-of-scope questions.

Endpoint: `POST /api/chat` — accepts `{messages: [...], lang}`, streams `text/plain`. Component lives at `components/chat-bubble.tsx`, mounted in the root layout.

## 🛡️ Bulletproof demo cache (server-down resilience)

The console has a **Preload demo** button (top-right header). Click it once before going on stage:

- Fires every demo endpoint in parallel (3 at a time): grade × 4 langs, streaming reasoning × 4 langs, plan × 4 langs, all 6 perils × English, all 4 cascade scenarios, portfolio.
- Stores ~22 results in `localStorage` under versioned keys (`dr-cache-v1:*`) with 24h TTL.
- A green badge appears: *"Demo ready · 22 cached"*.

After preload, every scene checks cache first and serves instantly. The streaming reasoning panel **replays** from cache token-by-token with ~15-30ms per word, preserving the cinematic feel even though it's coming from disk.

**If IonRouter goes down mid-pitch, the demo doesn't.** Streaming, scoring, simulating, plan generation, portfolio data — all served from the user's browser. No spinner, no error.

The trash icon next to the preload badge clears the cache. Live data feeds (USGS, NWS, NIFC, Oakland) still hit live since they're the demo's "look, real-time signals" moment.

## ⭐ Demo this on ONE page

**Open http://localhost:3001/console** — every scene in one URL with a tabbed interface, sticky language toggle, sticky live signals strip. No page-hopping during the demo.

The 9 dedicated routes below remain available for deep-dive Q&A.

## Demo flow (5-min pitch — two-sided platform)

### SMB-facing
| Screen | URL | What to show |
|---|---|---|
| **Landing** | `/` | Hero, two-sided platform pitch (SMB + MGA), ROI math, sponsor alignment |
| **Photo Quote** | `/quote` | Click *Grade Oakland Bagels (live LLM)* — **streaming reasoning panel** types out the underwriter's notes character-by-character while the score and factors come in. Or upload your own photo for vision grading. |
| **Action Plan** | `/plan` | LLM regenerates 5-7 prioritized steps with $/yr savings on every open. |
| **What-If Simulator** | `/simulate` | Pick *Kitchen fire at 3am* (or any of 6 perils) → LLM simulates claim hour-by-hour, shows what current policy pays vs the gap, recommends a specific rider. |
| **Readiness Dashboard** | `/dashboard` | Radial gauge, 6-mo trend, upcoming actions, coverage gap alert |

### MGA-facing (District Cover's command room)
| Screen | URL | What to show |
|---|---|---|
| **Risk Ontology** ⭐ | `/ontology` | Palantir-grade graph: every policy, property, owner, claim, neighborhood, weather event, inspector as a connected node. Click any node → 2-hop neighborhood lights up. Run a peril scenario (block fire / atmospheric river / earthquake / civil unrest) → cascade animates outward, projected exposure + reinsurance treaty math + cession-layer breakdown + hour-by-hour timeline + strategic recommendation. |
| **Risk Map** | `/map` | Oakland street grid with 28 LLM-generated business markers, heat zones, status filters, click-to-detail side panel. |
| **Portfolio** | `/portfolio` | KPI strip (GWP, policies, loss ratio), 12-mo trend chart, industry pie, top-risks queue, live bindings stream, neighborhood concentration. |
| **Underwriting Packet** | `/broker` | One-page risk profile branded for District Cover. Submission ID, AI vision findings, coverage class, indicated premium. |

## Tech

- Next.js 15 · React 19 · TypeScript · Tailwind v4
- Framer Motion · Recharts (radial + line charts)
- 100% mock data; production replaces with Computer Vision API + carrier paper

## What's real vs. demo-only

- **Real**: vision grading of storefronts, public-records cross-reference (Oakland permits, Yelp, loss-history APIs), dynamic premium re-pricing on data updates, document auto-extraction from QuickBooks / payroll. All proven in 2025/26.
- **Demo-only**: mock data + illustrated storefront. Production replaces with real photos, partner data feeds, and District Cover's carrier paper.

## Why this wins

The brief literally says: *"Many businesses are denied not due to actual risk, but because they can't produce the right paperwork."*
The Broker View screen is exactly that — a one-page packet, generated automatically, in the format the underwriter wants.
