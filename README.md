# FeedIQ — Instagram Algorithm Analyzer

AI-powered tool that analyzes your Instagram post data to decode what the algorithm rewards, identify trending patterns, and generate actionable content recommendations.

## How It Works
1. Export your posts CSV from **Meta Business Suite → Content → Posts → Export**
2. Upload it (or paste manually)
3. Claude AI analyzes engagement patterns, posting times, hashtags, and content types
4. Get a full dashboard: algorithm signals, trending patterns, what's working, content recommendations, and a 30-day plan

## Tech Stack
- **Frontend**: React + TypeScript + Vite + Tailwind CSS + Recharts
- **Backend**: Node.js + Express + TypeScript
- **AI**: Claude claude-sonnet-4-6 via Anthropic SDK

## Setup

### 1. Add your API key
```bash
# backend/.env
ANTHROPIC_API_KEY=sk-ant-...
```

### 2. Install & run
```bash
# Terminal 1 — Backend
cd backend && npm install && npm run dev

# Terminal 2 — Frontend
cd frontend && npm install && npm run dev
```

App runs at **http://localhost:3000**

## Project Structure
```
social-analyzer/
  backend/
    src/server.ts     — Express API + Claude integration
  frontend/
    src/
      App.tsx                       — Main app shell
      components/
        UploadPanel.tsx             — CSV upload + manual entry
        Dashboard.tsx               — Full analysis dashboard
      types/index.ts                — Shared TypeScript types
```

## API Endpoints
- `POST /api/analyze/manual` — JSON body with posts array
- `POST /api/analyze/upload` — Multipart CSV upload
- `GET  /api/health`         — Health check
