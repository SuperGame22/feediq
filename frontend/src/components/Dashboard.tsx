import React, { useState } from 'react';
import {
  TrendingUp, Zap, Clock, Hash, CheckCircle, XCircle,
  Lightbulb, Calendar, Target, Award, ChevronDown, ChevronUp,
  BarChart2, ArrowUpRight, Flame, RefreshCw
} from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import type { AnalysisResult } from '../types';

interface Props {
  result: AnalysisResult;
  postCount: number;
  onReset: () => void;
}

const HEALTH_COLORS = {
  excellent: 'text-green-400',
  good: 'text-blue-400',
  needs_improvement: 'text-yellow-400',
  poor: 'text-red-400',
};

const IMPACT_COLORS = {
  high: 'bg-red-900/40 border-red-700/50 text-red-300',
  medium: 'bg-yellow-900/40 border-yellow-700/50 text-yellow-300',
  low: 'bg-blue-900/40 border-blue-700/50 text-blue-300',
};

const PRIORITY_COLORS = {
  high: { dot: 'bg-red-400', badge: 'bg-red-900/40 text-red-300 border-red-700/50' },
  medium: { dot: 'bg-yellow-400', badge: 'bg-yellow-900/40 text-yellow-300 border-yellow-700/50' },
  low: { dot: 'bg-blue-400', badge: 'bg-blue-900/40 text-blue-300 border-blue-700/50' },
};

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="bg-gray-900/60 border border-gray-800 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-800/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-brand-400">{icon}</span>
          <span className="font-semibold text-white">{title}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>
      {open && <div className="px-5 pb-5 pt-1">{children}</div>}
    </div>
  );
}

export default function Dashboard({ result, postCount, onReset }: Props) {
  const { summary, algorithmSignals, trendingPatterns, contentTypeBreakdown,
    postingTimeAnalysis, hashtagAnalysis, whatIsWorking, whatIsNotWorking,
    contentRecommendations, thirtyDayPlan, competitorInsights, quickWins } = result;

  // Chart data for content types
  const contentChartData = contentTypeBreakdown.map(c => ({
    name: c.type,
    engagement: parseFloat(c.avgEngagement?.replace('%', '') || '0') || 0,
  }));

  const CHART_COLORS = ['#c534ee', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Analysis Complete</h2>
          <p className="text-gray-400 text-sm mt-0.5">{postCount} posts analyzed · Powered by Claude AI</p>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-xl text-sm text-gray-300 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          New Analysis
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-4">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Health Score</p>
          <p className={`text-3xl font-bold mt-1 ${HEALTH_COLORS[summary.overallHealth]}`}>{summary.healthScore}</p>
          <p className="text-gray-500 text-xs mt-0.5 capitalize">{summary.overallHealth.replace('_', ' ')}</p>
        </div>
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-4">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Avg Engagement</p>
          <p className="text-3xl font-bold mt-1 text-white">{summary.avgEngagementRate}</p>
          <p className="text-gray-500 text-xs mt-0.5">per post</p>
        </div>
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-4">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Top Format</p>
          <p className="text-xl font-bold mt-1 text-white truncate">{summary.topContentType}</p>
          <p className="text-gray-500 text-xs mt-0.5">best performing</p>
        </div>
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-4">
          <p className="text-gray-400 text-xs uppercase tracking-wider">Best Time</p>
          <p className="text-lg font-bold mt-1 text-white leading-tight">{summary.bestPostingTime}</p>
          <p className="text-gray-500 text-xs mt-0.5">to post</p>
        </div>
      </div>

      {/* Quick wins */}
      {quickWins && quickWins.length > 0 && (
        <div className="bg-gradient-to-r from-brand-900/40 to-purple-900/40 border border-brand-700/40 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Flame className="w-5 h-5 text-brand-400" />
            <h3 className="font-semibold text-white">Quick Wins — Do These This Week</h3>
          </div>
          <ul className="space-y-2">
            {quickWins.map((win, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-200">
                <ArrowUpRight className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                {win}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Algorithm signals */}
      <Section title="Algorithm Signals" icon={<Zap className="w-5 h-5" />}>
        <div className="space-y-3">
          {algorithmSignals.map((sig, i) => (
            <div key={i} className={`p-4 rounded-xl border ${IMPACT_COLORS[sig.impact]}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">{sig.signal}</p>
                  <p className="text-xs mt-1 opacity-80">{sig.evidence}</p>
                </div>
                <span className="text-xs uppercase tracking-wider font-medium opacity-70 shrink-0">{sig.impact}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Trending patterns */}
      <Section title="Trending Patterns" icon={<TrendingUp className="w-5 h-5" />}>
        <div className="grid gap-3 sm:grid-cols-2">
          {trendingPatterns.map((p, i) => (
            <div key={i} className="p-4 bg-gray-800/40 rounded-xl border border-gray-700/50">
              <p className="font-semibold text-white text-sm">{p.pattern}</p>
              <p className="text-gray-400 text-xs mt-1">{p.description}</p>
              <div className="mt-2 flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3 text-green-400" />
                <p className="text-green-400 text-xs font-medium">{p.performanceImpact}</p>
              </div>
              {p.examples && p.examples.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.examples.slice(0, 3).map((ex, j) => (
                    <span key={j} className="text-xs bg-gray-700/60 text-gray-300 px-2 py-0.5 rounded-full">{ex}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* Content type performance */}
      {contentTypeBreakdown.length > 0 && (
        <Section title="Content Type Performance" icon={<BarChart2 className="w-5 h-5" />}>
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-3">
              {contentTypeBreakdown.map((c, i) => (
                <div key={i} className="p-3 bg-gray-800/40 rounded-xl border border-gray-700/50">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-white text-sm">{c.type}</span>
                    <span className="text-xs text-gray-400">{c.avgEngagement} eng.</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Avg reach: {c.avgReach}</p>
                  <p className="text-xs text-brand-400 mt-1">{c.recommendation}</p>
                </div>
              ))}
            </div>
            {contentChartData.length > 1 && (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={contentChartData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      labelStyle={{ color: '#f9fafb' }}
                      itemStyle={{ color: '#c534ee' }}
                    />
                    <Bar dataKey="engagement" radius={[4, 4, 0, 0]}>
                      {contentChartData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* Posting time */}
      <Section title="Posting Time Analysis" icon={<Clock className="w-5 h-5" />}>
        <div className="space-y-4">
          <p className="text-gray-300 text-sm">{postingTimeAnalysis.insight}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-green-900/20 border border-green-700/40 rounded-xl">
              <p className="text-xs text-green-400 font-medium mb-2">Best Days</p>
              <div className="flex flex-wrap gap-1">
                {postingTimeAnalysis.bestDays?.map((d, i) => (
                  <span key={i} className="text-xs bg-green-800/40 text-green-300 px-2 py-0.5 rounded-full">{d}</span>
                ))}
              </div>
            </div>
            <div className="p-3 bg-blue-900/20 border border-blue-700/40 rounded-xl">
              <p className="text-xs text-blue-400 font-medium mb-2">Best Hours</p>
              <div className="flex flex-wrap gap-1">
                {postingTimeAnalysis.bestHours?.map((h, i) => (
                  <span key={i} className="text-xs bg-blue-800/40 text-blue-300 px-2 py-0.5 rounded-full">{h}</span>
                ))}
              </div>
            </div>
            <div className="p-3 bg-red-900/20 border border-red-700/40 rounded-xl">
              <p className="text-xs text-red-400 font-medium mb-2">Avoid</p>
              <div className="flex flex-wrap gap-1">
                {postingTimeAnalysis.worstTimes?.map((t, i) => (
                  <span key={i} className="text-xs bg-red-800/40 text-red-300 px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Hashtag analysis */}
      <Section title="Hashtag Analysis" icon={<Hash className="w-5 h-5" />}>
        <div className="space-y-3">
          <p className="text-gray-300 text-sm">{hashtagAnalysis.insight}</p>
          <p className="text-brand-300 text-sm">{hashtagAnalysis.recommendedStrategy}</p>
          {hashtagAnalysis.topHashtags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {hashtagAnalysis.topHashtags.map((tag, i) => (
                <span key={i} className="text-sm bg-brand-900/30 border border-brand-700/40 text-brand-300 px-3 py-1 rounded-full">
                  #{tag.replace('#', '')}
                </span>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* What's working / not working */}
      <div className="grid md:grid-cols-2 gap-5">
        <Section title="What's Working" icon={<CheckCircle className="w-5 h-5 text-green-400" />}>
          <div className="space-y-3">
            {whatIsWorking.map((item, i) => (
              <div key={i} className="p-3 bg-green-900/15 border border-green-800/40 rounded-xl">
                <p className="text-white text-sm font-medium">{item.finding}</p>
                <p className="text-gray-400 text-xs mt-1">{item.why}</p>
                {item.dataPoint && <p className="text-green-400 text-xs mt-1 font-medium">📊 {item.dataPoint}</p>}
              </div>
            ))}
          </div>
        </Section>

        <Section title="What's Not Working" icon={<XCircle className="w-5 h-5 text-red-400" />}>
          <div className="space-y-3">
            {whatIsNotWorking.map((item, i) => (
              <div key={i} className="p-3 bg-red-900/15 border border-red-800/40 rounded-xl">
                <p className="text-white text-sm font-medium">{item.finding}</p>
                <p className="text-gray-400 text-xs mt-1">{item.why}</p>
                {item.fix && <p className="text-yellow-400 text-xs mt-1">💡 Fix: {item.fix}</p>}
              </div>
            ))}
          </div>
        </Section>
      </div>

      {/* Content recommendations */}
      <Section title="Content Recommendations" icon={<Lightbulb className="w-5 h-5" />}>
        <div className="space-y-4">
          {contentRecommendations.map((rec, i) => (
            <div key={i} className="p-4 bg-gray-800/40 border border-gray-700/50 rounded-xl">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${PRIORITY_COLORS[rec.priority].dot}`} />
                  <h4 className="font-semibold text-white text-sm">{rec.title}</h4>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${PRIORITY_COLORS[rec.priority].badge}`}>
                  {rec.priority}
                </span>
              </div>
              <p className="text-gray-300 text-sm mb-2">{rec.description}</p>
              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div>
                  <span className="text-gray-500">Format: </span>
                  <span className="text-gray-200">{rec.format}</span>
                </div>
                <div>
                  <span className="text-gray-500">Post at: </span>
                  <span className="text-gray-200">{rec.bestTimeToPost}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500">Expected impact: </span>
                  <span className="text-green-400">{rec.estimatedImpact}</span>
                </div>
              </div>
              {rec.exampleHook && (
                <div className="p-2 bg-gray-700/40 rounded-lg border border-gray-600/40 text-xs text-gray-300 italic">
                  "{rec.exampleHook}"
                </div>
              )}
              {rec.hashtags?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {rec.hashtags.map((tag, j) => (
                    <span key={j} className="text-xs bg-gray-700/50 text-gray-400 px-2 py-0.5 rounded-full">
                      #{tag.replace('#', '')}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* 30-day plan */}
      {thirtyDayPlan?.length > 0 && (
        <Section title="30-Day Content Plan" icon={<Calendar className="w-5 h-5" />}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {thirtyDayPlan.map((week, i) => (
              <div key={i} className="p-4 bg-gray-800/40 rounded-xl border border-gray-700/50">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-brand-600/40 text-brand-300 text-xs flex items-center justify-center font-bold">
                    {week.week}
                  </span>
                  <span className="text-white font-semibold text-sm">{week.focus}</span>
                </div>
                <p className="text-xs text-brand-400 mb-2">{week.frequency}</p>
                <ul className="space-y-1">
                  {week.contentIdeas.map((idea, j) => (
                    <li key={j} className="text-xs text-gray-400 flex items-start gap-1">
                      <span className="text-gray-600 shrink-0">·</span>
                      {idea}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Competitor insights */}
      {competitorInsights && (
        <Section title="Competitive Insights" icon={<Target className="w-5 h-5" />}>
          <p className="text-gray-300 text-sm leading-relaxed">{competitorInsights}</p>
        </Section>
      )}

      {/* Footer */}
      <div className="text-center pb-6">
        <button
          onClick={onReset}
          className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl text-gray-300 text-sm transition-colors"
        >
          Start New Analysis
        </button>
      </div>
    </div>
  );
}
