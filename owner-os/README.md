# Owner-OS

**The AI operating system for studios, salons & boutiques.**
Track 1 submission · Plug & Play SMB Innovation Sprint · pilot business: **Wild & The Barre**, Redwood City.

## What it does

Replaces 5+ disconnected tools (Mindbody, Mailchimp, Square retail, IG management, retention spreadsheets) with one AI agent that:

- Scans inventory by phone camera and auto-reorders before stockout.
- Spots ghosting members 14 days before they cancel and texts them in the owner's voice.
- Generates IG content from cameras already in the studio.
- Auto-fills empty class slots from the waitlist.
- Forecasts revenue and proposes schedule changes.

## Run locally (Windows)

```bash
cd E:\urban\owner-os
npm install
npm run dev
```

Opens on http://localhost:3000

### Required: IonRouter API key (real LLM data, no mocks)

Both AI features in this app — member retention drafting and the live `/agent` activity feed — call **IonRouter** directly for every interaction. There are no mock fallbacks.

Create `.env.local` in this directory:

```ini
IONROUTER_API_KEY=sk-your-key
# Optional overrides:
# IONROUTER_BASE_URL=https://api.ionrouter.io/v1
# IONROUTER_TEXT_MODEL=glm-5
```

Without a key the API endpoints return `503` and the UI shows a clear error state.

### Live AI features

- **`/members`** — click **Regenerate with AI** on any at-risk member. The endpoint calls `glm-5` to draft a retention SMS in Natalia's voice.
- **`/agent`** — every 12 seconds the page polls `/api/agent-tick`, which fires a fresh LLM call returning a new autonomous action. Each entry on the feed is a real generation.

## Demo flow (3-min pitch)

| Screen | URL | What to show |
|---|---|---|
| **Landing** | `/` | Hero, 6-pain → 1-agent grid, ROI math, Wild & The Barre pilot |
| **Onboarding** | `/onboarding` | 90-second wizard: connect Square → upload member CSV → pick texting voice |
| **Dashboard** | `/dashboard` | Live KPIs, revenue vs forecast chart, agent log, stockout alert |
| **AI Scan** | `/scan` | Click "Run AI scan" — vision animation detects 6 SKUs, 3 below par, 1-click reorder |
| **Members** | `/members` | At-risk list → click Priya → "Regenerate with AI" calls Claude Opus 4.7 in your voice |
| **Agent** | `/agent` | Live activity stream — new actions appear every ~9s |

## Tech

- Next.js 15 · React 19 · TypeScript · Tailwind v4
- Framer Motion for animations
- Recharts for charts
- 100% mock data — no backend needed for the demo

## What's real vs. demo-only

- **Real**: vision-based shelf scanning, voice-tone text generation, demand forecasting, embedded payments — all proven model capabilities in 2025/2026.
- **Demo-only**: data is mocked for the pitch. Production would integrate Square / Mindbody / QuickBooks APIs.
