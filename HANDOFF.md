# FeedIQ — Handoff Document
**Project:** AI-powered Instagram algorithm analyzer for social media managers
**Status:** V1 complete. Code on GitHub. Railway deployment ~90% done (one step remaining).
**Last updated:** March 11, 2026

---

## What Was Built (V1)

A web app that accepts a Meta Business Suite CSV export, analyzes 30–50 posts with Claude AI, and returns a full insights dashboard:
- Algorithm signals, trending patterns, content type performance (bar chart)
- Posting time/day analysis, hashtag strategy
- What's working / not working
- Content recommendations with hooks, hashtags, post times
- 30-day content plan, quick wins

**Tech Stack:**
- Frontend: React + TypeScript + Vite + Tailwind CSS + Recharts
- Backend: Node.js + Express + TypeScript
- AI: Claude Haiku (claude-haiku-4-5-20251001) via direct `fetch()` to Anthropic API
- Location: `~/social-analyzer/`
- GitHub: `git@github.com:SuperGame22/feediq.git`

**To run locally:**
```bash
~/social-analyzer/start.sh
# Frontend: http://localhost:3000
# Backend:  http://localhost:3001
```

---

## Current State (March 2026)

### Done
- [x] Full analysis engine with pre-aggregation (handles 30–50 posts without token overflow)
- [x] CSV upload from Meta Business Suite — no fake/sample data, no hallucinations
- [x] Minimum 5 posts required; data quality indicator (green ≥30, yellow 15–29, orange <15)
- [x] Analysis blocked unless real CSV is uploaded
- [x] Step-by-step export instructions built into the UI
- [x] node-fetch ETIMEDOUT bug fixed (uses raw `fetch()` instead of Anthropic SDK)
- [x] Production static file serving (Express serves the built React app)
- [x] Railway config (`railway.json`) and root `package.json` build script
- [x] Code pushed to GitHub (clean — no secrets committed)

### One Step Remaining to Go Live
Railway deployment needs to be completed in the web UI:
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub repo → `SuperGame22/feediq`
2. After project is created, go to **Variables** tab → add:
   - `ANTHROPIC_API_KEY` = your (rotated) API key
   - `NODE_ENV` = `production`
3. Railway will auto-build and deploy. The app will be live at a `*.railway.app` URL.

### IMPORTANT: Rotate Your API Key
The old API key (`sk-ant-api03-RkRq...`) was accidentally committed in an earlier git session. GitHub blocked the push and the old history was wiped, but the key may be compromised. **Rotate it at [console.anthropic.com](https://console.anthropic.com) → API Keys before deploying.**

---

## How the App Gets Data

**Only method: CSV upload from Meta Business Suite**

Export path: `Meta Business Suite → Content → Posts → Export`

The CSV includes: date, post type, caption, reach, impressions, likes, comments, shares, saves, video views, engagement rate.

The backend normalizes many CSV header variations automatically.

---

## Key Technical Notes

### Why raw fetch() instead of Anthropic SDK
The `@anthropic-ai/sdk` package hardcodes `node-fetch` internally, which causes ETIMEDOUT errors when running as a long-lived Express server. Fix is in `backend/src/server.ts` — `callClaude()` calls the Anthropic REST API directly via Node's native `fetch()`.

### Pre-aggregation for large post sets
`aggregatePosts()` in `server.ts` pre-computes all stats (avg reach by type, best time slots, top hashtags, top/bottom posts) before sending to Claude. This prevents token overflow for 30–50 post datasets. Claude receives a compact summary + a compact per-post table, not raw rows.

### Build process for Railway
Root `package.json` build script:
```
cd frontend && npm install && npm run build && cp -r dist ../backend/public
```
The Express server serves `backend/public/` as static files in production (`NODE_ENV=production`).

---

## V2 Build Priorities

### 1. Instagram Graph API integration (biggest unlock)
- User connects Instagram Business account via OAuth
- App pulls posts + metrics automatically (no CSV needed)
- Requires: Meta Developer App, Business Verification, Graph API approval
- Endpoints: `/me/media`, `/media/{id}/insights`

### 2. Upgrade AI model
- Switch from claude-haiku-4-5-20251001 → claude-sonnet-4-6 for deeper analysis
- Change one line in `server.ts` `callClaude()`

### 3. Competitor analysis
- Input competitor handles, compare content strategy
- Requires Graph API or third-party data (Apify, PhantomBuster)

### 4. Scheduled weekly reports
- Auto-pull data, re-run analysis, email digest
- Requires: cron job, Resend or SendGrid, user accounts

### 5. User accounts + history
- Save past analyses, track month-over-month improvement
- Requires: Supabase (Postgres + auth)

### 6. Multi-platform
- TikTok (Research API — most open), YouTube (Data API v3), LinkedIn

---

## V2 Architecture

```
Frontend (React)
    ↓
Backend API (Express or Next.js)
    ├── /auth         — OAuth with Meta/Instagram
    ├── /connect      — Store access tokens
    ├── /fetch-data   — Pull posts from Instagram Graph API
    ├── /analyze      — Claude analysis
    └── /history      — Save/retrieve past analyses

Database (Supabase / Postgres)
    ├── users
    ├── connected_accounts (access tokens)
    ├── posts (cached Instagram data)
    └── analyses (saved results)
```

---

## Open Questions for V2 Planning

1. B2B (agencies/brands) or B2C (individual creators)?
2. TikTok first instead of waiting for Instagram API approval?
3. Freemium: free CSV upload, paid for API auto-sync + history?
4. Target user: solo creator or social media manager at agency?
