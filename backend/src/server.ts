import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import Papa from 'papaparse';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY!;

async function callClaude(prompt: string, system: string, maxTokens = 8096): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120_000);
  try {
    console.log('  → Calling Anthropic API...');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    console.log('  → API responded:', res.status);
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Anthropic API error ${res.status}: ${err}`);
    }
    const data = await res.json() as { content: { type: string; text: string }[] };
    return data.content[0]?.text ?? '';
  } finally {
    clearTimeout(timer);
  }
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ─── Types ────────────────────────────────────────────────────────────────────

interface PostRow {
  [key: string]: string;
}

interface AnalysisRequest {
  posts: PostRow[];
  accountHandle?: string;
  niche?: string;
  goal?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizeHeaders(row: PostRow): PostRow {
  const map: Record<string, string> = {
    // Meta Business Suite / Creator Studio CSV headers
    'publish time': 'date',
    'post published': 'date',
    'date': 'date',
    'post type': 'type',
    'content type': 'type',
    'type': 'type',
    'description': 'caption',
    'caption': 'caption',
    'message': 'caption',
    'reach': 'reach',
    'impressions': 'impressions',
    'post impressions': 'impressions',
    'likes': 'likes',
    'reactions': 'likes',
    'post reactions': 'likes',
    'comments': 'comments',
    'shares': 'shares',
    'saves': 'saves',
    'video views': 'video_views',
    'plays': 'video_views',
    'engagement rate': 'engagement_rate',
    'profile visits': 'profile_visits',
    'follows': 'follows',
  };

  const normalized: PostRow = {};
  for (const [key, value] of Object.entries(row)) {
    const lower = key.toLowerCase().trim();
    const mapped = map[lower] || lower;
    normalized[mapped] = value;
  }
  return normalized;
}

// Pre-compute aggregate stats so Claude gets numbers, not raw rows
function aggregatePosts(posts: PostRow[]) {
  const byType: Record<string, { count: number; reach: number; likes: number; comments: number; shares: number; saves: number; views: number; engRate: number[] }> = {};
  const byHour: Record<string, number[]> = {};
  const byDay: Record<string, number[]> = {};
  const hashtagCounts: Record<string, number> = {};

  let totalReach = 0, totalEng = 0, engCount = 0;

  for (const p of posts) {
    const type = p.type || 'Unknown';
    if (!byType[type]) byType[type] = { count: 0, reach: 0, likes: 0, comments: 0, shares: 0, saves: 0, views: 0, engRate: [] };
    const t = byType[type];
    t.count++;
    t.reach    += parseInt(p.reach || '0') || 0;
    t.likes    += parseInt(p.likes || '0') || 0;
    t.comments += parseInt(p.comments || '0') || 0;
    t.shares   += parseInt(p.shares || '0') || 0;
    t.saves    += parseInt(p.saves || '0') || 0;
    t.views    += parseInt(p.video_views || '0') || 0;
    const er = parseFloat(p.engagement_rate || '0');
    if (er > 0) t.engRate.push(er);

    totalReach += parseInt(p.reach || '0') || 0;
    if (er > 0) { totalEng += er; engCount++; }

    // Parse date for time-of-day analysis
    if (p.date) {
      const d = new Date(p.date);
      if (!isNaN(d.getTime())) {
        const hour = d.getHours();
        const slot = hour < 6 ? 'overnight(0-6)' : hour < 10 ? 'morning(6-10)' : hour < 14 ? 'midday(10-14)' : hour < 18 ? 'afternoon(14-18)' : hour < 21 ? 'evening(18-21)' : 'night(21-24)';
        const day = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
        const reach = parseInt(p.reach || '0') || 0;
        if (!byHour[slot]) byHour[slot] = [];
        byHour[slot].push(reach);
        if (!byDay[day]) byDay[day] = [];
        byDay[day].push(reach);
      }
    }

    // Extract hashtags from caption
    const tags = (p.caption || '').match(/#\w+/g) || [];
    for (const tag of tags) {
      hashtagCounts[tag.toLowerCase()] = (hashtagCounts[tag.toLowerCase()] || 0) + 1;
    }
  }

  // Sort time slots by avg reach
  const avgBySlot = Object.entries(byHour).map(([slot, arr]) => ({ slot, avg: Math.round(arr.reduce((a,b) => a+b,0) / arr.length) })).sort((a,b) => b.avg - a.avg);
  const avgByDay  = Object.entries(byDay).map(([day, arr]) => ({ day, avg: Math.round(arr.reduce((a,b) => a+b,0) / arr.length) })).sort((a,b) => b.avg - a.avg);
  const topTags   = Object.entries(hashtagCounts).sort((a,b) => b[1]-a[1]).slice(0, 15).map(([tag]) => tag);

  // Top/bottom posts
  const sorted = [...posts].sort((a,b) => (parseInt(b.reach||'0')||0) - (parseInt(a.reach||'0')||0));
  const topPosts = sorted.slice(0, 5).map(p => ({
    type: p.type, date: p.date?.slice(0,10), reach: p.reach, likes: p.likes, saves: p.saves, shares: p.shares, engRate: p.engagement_rate, caption: p.caption?.slice(0,100),
  }));
  const bottomPosts = sorted.slice(-3).map(p => ({
    type: p.type, date: p.date?.slice(0,10), reach: p.reach, engRate: p.engagement_rate, caption: p.caption?.slice(0,80),
  }));

  const typeStats = Object.entries(byType).map(([type, s]) => ({
    type, count: s.count,
    avgReach: Math.round(s.reach / s.count),
    avgLikes: Math.round(s.likes / s.count),
    avgComments: Math.round(s.comments / s.count),
    avgShares: Math.round(s.shares / s.count),
    avgSaves: Math.round(s.saves / s.count),
    avgViews: s.views > 0 ? Math.round(s.views / s.count) : null,
    avgEngRate: s.engRate.length ? (s.engRate.reduce((a,b)=>a+b,0)/s.engRate.length).toFixed(2) + '%' : 'N/A',
  })).sort((a,b) => b.avgReach - a.avgReach);

  return {
    totalPosts: posts.length,
    avgReach: Math.round(totalReach / posts.length),
    avgEngRate: engCount > 0 ? (totalEng / engCount).toFixed(2) + '%' : 'N/A',
    typeStats,
    bestTimeSlots: avgBySlot.slice(0, 3),
    worstTimeSlots: avgBySlot.slice(-2),
    bestDays: avgByDay.slice(0, 3),
    topHashtags: topTags,
    topPosts,
    bottomPosts,
  };
}

function buildPrompt(data: AnalysisRequest): string {
  const { posts, accountHandle, niche, goal } = data;
  const stats = aggregatePosts(posts);

  // Compact per-post table (date, type, reach, eng%, saves, caption snippet)
  const postTable = posts.slice(0, 50).map((p, i) => {
    const reach = p.reach || '?';
    const er = p.engagement_rate ? p.engagement_rate + '%' : '?';
    const saves = p.saves || '0';
    const shares = p.shares || '0';
    const caption = (p.caption || '').slice(0, 80).replace(/\n/g, ' ');
    const date = p.date?.slice(0, 10) || '?';
    return `${i+1}|${date}|${p.type||'?'}|reach:${reach}|eng:${er}|saves:${saves}|shares:${shares}|"${caption}"`;
  }).join('\n');

  return `You are an expert Instagram algorithm analyst. Analyze this account's real performance data and return ONLY valid JSON.
${accountHandle ? `Account: @${accountHandle}` : ''}${niche ? ` | Niche: ${niche}` : ''}${goal ? ` | Goal: ${goal}` : ''}

=== PRE-COMPUTED STATS (${stats.totalPosts} posts) ===
Avg reach: ${stats.avgReach} | Avg engagement rate: ${stats.avgEngRate}

Content type performance:
${stats.typeStats.map(t => `  ${t.type}: ${t.count} posts, avg reach ${t.avgReach}, avg eng ${t.avgEngRate}, avg saves ${t.avgSaves}, avg shares ${t.avgShares}${t.avgViews ? `, avg views ${t.avgViews}` : ''}`).join('\n')}

Best posting times (by avg reach):
${stats.bestTimeSlots.map(s => `  ${s.slot}: avg ${s.avg} reach`).join('\n')}
Worst times: ${stats.worstTimeSlots.map(s => s.slot).join(', ')}

Best days: ${stats.bestDays.map(d => `${d.day}(avg ${d.avg})`).join(', ')}

Top hashtags used: ${stats.topHashtags.join(', ')}

Top 5 posts by reach:
${stats.topPosts.map(p => `  ${p.date} | ${p.type} | reach:${p.reach} | saves:${p.saves} | shares:${p.shares} | eng:${p.engRate}% | "${p.caption}"`).join('\n')}

Bottom 3 posts:
${stats.bottomPosts.map(p => `  ${p.date} | ${p.type} | reach:${p.reach} | eng:${p.engRate}% | "${p.caption}"`).join('\n')}

=== ALL POSTS (compact) ===
#|date|type|reach|eng%|saves|shares|caption
${postTable}

=== OUTPUT ===
Return ONLY this JSON structure. Max 120 chars per string. Max 5 items per array:
{"summary":{"totalPosts":0,"avgEngagementRate":"","topContentType":"","bestPostingTime":"","overallHealth":"good","healthScore":0},"algorithmSignals":[{"signal":"","evidence":"","impact":"high"}],"trendingPatterns":[{"pattern":"","description":"","performanceImpact":"","examples":[]}],"contentTypeBreakdown":[{"type":"","avgReach":"","avgEngagement":"","recommendation":""}],"postingTimeAnalysis":{"bestDays":[],"bestHours":[],"worstTimes":[],"insight":""},"hashtagAnalysis":{"topHashtags":[],"recommendedStrategy":"","insight":""},"whatIsWorking":[{"finding":"","why":"","dataPoint":""}],"whatIsNotWorking":[{"finding":"","why":"","fix":""}],"contentRecommendations":[{"priority":"high","title":"","description":"","format":"","estimatedImpact":"","exampleHook":"","bestTimeToPost":"","hashtags":[]}],"thirtyDayPlan":[{"week":1,"focus":"","contentIdeas":[],"frequency":""}],"competitorInsights":"","quickWins":[]}

Use only real numbers from the data above. No fabrication. Reference specific posts when relevant.`;
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Analyze from CSV upload
app.post('/api/analyze/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const csv = req.file.buffer.toString('utf-8');
    const parsed = Papa.parse<PostRow>(csv, { header: true, skipEmptyLines: true });

    if (parsed.errors.length > 0 && parsed.data.length === 0) {
      res.status(400).json({ error: 'Could not parse CSV file', details: parsed.errors });
      return;
    }

    const posts = parsed.data.map(normalizeHeaders);
    const accountHandle = req.body.accountHandle || '';
    const niche = req.body.niche || '';
    const goal = req.body.goal || '';

    const analysis = await runAnalysis({ posts, accountHandle, niche, goal });
    res.json({ success: true, postCount: posts.length, analysis });
  } catch (err) {
    console.error('Upload analyze error:', err);
    res.status(500).json({ error: 'Analysis failed', details: String(err) });
  }
});

// Analyze from JSON data (manual entry)
app.post('/api/analyze/manual', async (req, res) => {
  console.log('📥 /api/analyze/manual hit');
  try {
    const { posts, accountHandle, niche, goal } = req.body as AnalysisRequest;
    if (!posts || posts.length === 0) {
      res.status(400).json({ error: 'No posts provided' });
      return;
    }

    console.log(`🔍 Analyzing ${posts.length} posts...`);
    const normalizedPosts = posts.map(normalizeHeaders);
    const analysis = await runAnalysis({ posts: normalizedPosts, accountHandle, niche, goal });
    console.log('✅ Analysis complete');
    res.json({ success: true, postCount: normalizedPosts.length, analysis });
  } catch (err) {
    console.error('Manual analyze error:', err);
    res.status(500).json({ error: 'Analysis failed', details: String(err) });
  }
});

// Stream analysis (SSE) for real-time feedback
app.post('/api/analyze/stream', upload.single('file'), async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    let posts: PostRow[] = [];

    if (req.file) {
      const csv = req.file.buffer.toString('utf-8');
      const parsed = Papa.parse<PostRow>(csv, { header: true, skipEmptyLines: true });
      posts = parsed.data.map(normalizeHeaders);
    } else if (req.body.posts) {
      posts = (req.body.posts as PostRow[]).map(normalizeHeaders);
    }

    if (posts.length === 0) {
      res.write(`data: ${JSON.stringify({ error: 'No data' })}\n\n`);
      res.end();
      return;
    }

    const prompt = buildPrompt({
      posts,
      accountHandle: req.body.accountHandle,
      niche: req.body.niche,
      goal: req.body.goal,
    });

    res.write(`data: ${JSON.stringify({ type: 'start', postCount: posts.length })}\n\n`);

    const fullText = await callClaude(
      prompt,
      'You are a JSON API. Always respond with valid JSON only. No markdown, no code fences, no explanation. Just the raw JSON object.',
    );

    const cleaned = fullText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end !== -1) {
      const analysis = JSON.parse(cleaned.slice(start, end + 1));
      res.write(`data: ${JSON.stringify({ type: 'complete', analysis })}\n\n`);
    }

    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ type: 'error', error: String(err) })}\n\n`);
    res.end();
  }
});

// ─── Core analysis function ───────────────────────────────────────────────────

async function runAnalysis(data: AnalysisRequest) {
  const prompt = buildPrompt(data);
  const text = await callClaude(
    prompt,
    'You are a JSON API. Always respond with valid JSON only. No markdown, no code fences, no explanation. Just the raw JSON object.',
  );

  // Strip markdown code fences if present
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON object in AI response');

  return JSON.parse(cleaned.slice(start, end + 1));
}

// ─── Serve frontend in production ────────────────────────────────────────────

if (IS_PROD) {
  const publicPath = path.join(__dirname, '../../public');
  app.use(express.static(publicPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
  });
}

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ FeedIQ running on port ${PORT} (${IS_PROD ? 'production' : 'development'})`);
});
