# FeedIQ — Handoff Document
**Project:** AI-powered Instagram algorithm analyzer for social media managers
**Status:** V1 functional locally. Critical bug discovered. V2 roadmap defined.

---

## What Was Built (V1)

A web app that accepts Instagram post data, sends it to Claude AI, and returns a full analysis dashboard including:
- Algorithm signals, trending patterns, content type performance
- Posting time analysis, hashtag strategy
- What's working / not working
- Content recommendations with hooks, hashtags, post times
- 30-day content plan

**Tech Stack:**
- Frontend: React + TypeScript + Vite + Tailwind CSS + Recharts
- Backend: Node.js + Express + TypeScript
- AI: Claude Haiku via direct fetch to Anthropic API
- Location: `~/social-analyzer/`

**To run:**
```bash
~/social-analyzer/start.sh
# Opens at http://localhost:3000
```

---

## Critical Bug to Fix First

**Problem:** The app currently runs analysis even when no CSV is uploaded — only a social handle was entered. Claude hallucinates realistic-looking but completely fake data (fake post counts, fake reach numbers, fake saves). This is a serious trust issue.

**Fix required:**
- Block the Analyze button if no real post data was uploaded
- Remove the ability to type a handle and trigger analysis without data
- Clearly label sample data as "SAMPLE DATA — not your account"
- Add warning: "We cannot fetch Instagram data automatically. You must upload a CSV export."

---

## How the App Currently Gets Data

**Only one working method: manual CSV upload**

Export from Meta Business Suite:
`Meta Business Suite → Content → Posts → Export`

The CSV includes: date, post type, caption, reach, impressions, likes, comments, shares, saves, video views, engagement rate.

**What does NOT work yet:**
- Instagram Graph API (requires Meta Business approval — days to weeks)
- Scraping (violates ToS)
- Entering a handle to auto-fetch (no API access)

---

## V2 Build Priorities

### 1. Fix the hallucination bug (urgent)
Block analysis without real data. Never let AI generate fake metrics.

### 2. Instagram Graph API integration
- User connects their Instagram Business account via OAuth
- App pulls posts + metrics automatically (no CSV needed)
- Requires: Meta Developer App, Business Verification, Graph API approval
- Endpoints needed: `/me/media`, `/media/{id}/insights`
- This is the key unlock for a real product

### 3. Competitor analysis
- Input competitor handles
- Pull their public post data (engagement, content type, posting frequency)
- Compare your performance vs theirs
- Requires: same Graph API or a third-party data provider (e.g. Apify, PhantomBuster)

### 4. Trend detection (external signals)
- Pull trending audio from Instagram/TikTok
- Pull trending hashtags in your niche
- Cross-reference with your content strategy
- Possible sources: TikTok Research API, third-party trend tools

### 5. Scheduled reporting
- Weekly email digest: "Here's what to post this week"
- Auto-pull new data via API, re-run analysis, send report
- Requires: cron job, email service (Resend or SendGrid), user accounts

### 6. Multi-platform support
- TikTok (Research API — most open)
- YouTube (Data API v3 — very accessible)
- LinkedIn (Marketing API)
- Unified cross-platform dashboard

### 7. User accounts + history
- Save past analyses
- Track improvement over time
- Compare month-over-month
- Requires: database (Postgres or Supabase), auth (Clerk or Supabase Auth)

---

## Architecture for V2

```
Frontend (React)
    ↓
Backend API (Express or Next.js API routes)
    ├── /auth         — OAuth with Meta/Instagram
    ├── /connect      — Store access tokens
    ├── /fetch-data   — Pull posts from Instagram Graph API
    ├── /analyze      — Send to Claude, return structured insights
    └── /history      — Save/retrieve past analyses

Database (Supabase / Postgres)
    ├── users
    ├── connected_accounts (access tokens)
    ├── posts (cached Instagram data)
    └── analyses (saved results)

AI Layer (Claude claude-sonnet-4-6 for V2 — more accurate than Haiku)
```

---

## Known Issues in V1 Code

| Issue | File | Fix |
|-------|------|-----|
| No data validation — allows fake analysis | `App.tsx`, `UploadPanel.tsx` | Block Analyze if no CSV uploaded |
| Model is claude-haiku-4-5-20251001 (fast but less accurate) | `server.ts` line ~55 | Upgrade to claude-sonnet-4-6 for V2 |
| node-fetch SDK conflict — uses raw fetch workaround | `server.ts` | Upgrade `@anthropic-ai/sdk` to latest or pin Node 22+ |
| No user accounts | — | Add Supabase auth for V2 |
| No data persistence | — | Add database layer |
| Single-user local app only | — | Deploy to Railway / Render / Vercel for V2 |

---

## Deployment Path (when ready)

- **Backend:** Railway or Render (free tier available, env vars for API keys)
- **Frontend:** Vercel (free, auto-deploys from GitHub)
- **Database:** Supabase (free tier, Postgres + auth)
- **Domain:** Point custom domain to Vercel frontend

---

## Open Questions for V2 Planning

1. Is this B2B (sold to agencies/brands) or B2C (individual creators)?
2. Should it support TikTok first instead of waiting for Instagram API approval?
3. Freemium model — free CSV upload, paid for API auto-sync + history?
4. What's the target user: solo creator or social media manager at an agency?
