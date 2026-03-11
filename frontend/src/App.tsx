import React, { useState } from 'react';
import { BarChart2, Instagram, Sparkles } from 'lucide-react';
import UploadPanel from './components/UploadPanel';
import Dashboard from './components/Dashboard';
import type { PostRow, AnalysisResult } from './types';

type AppState = 'upload' | 'loading' | 'result' | 'error';

export default function App() {
  const [appState, setAppState] = useState<AppState>('upload');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [postCount, setPostCount] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [loadingMsg, setLoadingMsg] = useState('Analyzing your posts…');

  const analyze = async (
    posts: PostRow[],
    meta: { accountHandle: string; niche: string; goal: string }
  ) => {
    setAppState('loading');
    setPostCount(posts.length);
    setErrorMsg('');

    const msgs = [
      'Reading your posts…',
      'Detecting algorithm signals…',
      'Analyzing engagement patterns…',
      'Identifying trending content…',
      'Building recommendations…',
      'Writing your 30-day plan…',
    ];
    let msgIdx = 0;
    setLoadingMsg(msgs[0]);
    const msgInterval = setInterval(() => {
      msgIdx = (msgIdx + 1) % msgs.length;
      setLoadingMsg(msgs[msgIdx]);
    }, 2500);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 120000); // 2 min timeout
      const res = await fetch('/api/analyze/manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ posts, ...meta }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      clearInterval(msgInterval);

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error || `Server error ${res.status}`);
      }

      const data = await res.json();
      setResult(data.analysis);
      setPostCount(data.postCount || posts.length);
      setAppState('result');
    } catch (err) {
      clearInterval(msgInterval);
      setErrorMsg(String(err));
      setAppState('error');
    }
  };

  const analyzeFile = async (
    file: File,
    meta: { accountHandle: string; niche: string; goal: string }
  ) => {
    setAppState('loading');
    setErrorMsg('');

    const form = new FormData();
    form.append('file', file);
    form.append('accountHandle', meta.accountHandle);
    form.append('niche', meta.niche);
    form.append('goal', meta.goal);

    try {
      const res = await fetch('/api/analyze/upload', { method: 'POST', body: form });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      setResult(data.analysis);
      setPostCount(data.postCount);
      setAppState('result');
    } catch (err) {
      setErrorMsg(String(err));
      setAppState('error');
    }
  };

  void analyzeFile; // available for future file-direct upload

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Nav */}
      <header className="border-b border-gray-800/60 bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center">
              <BarChart2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-lg">FeedIQ</span>
              <span className="text-gray-500 text-xs ml-2">by AI</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Instagram className="w-3.5 h-3.5" />
            Instagram Analyzer
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Hero — only on upload */}
        {appState === 'upload' && (
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-brand-900/40 border border-brand-700/40 rounded-full text-brand-300 text-xs mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Powered by Claude AI
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">
              Decode Your Instagram Algorithm
            </h1>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Upload your post data and get AI-powered insights on what the algorithm rewards,
              what's trending, and exactly what to post next.
            </p>
          </div>
        )}

        {/* Upload */}
        {appState === 'upload' && (
          <UploadPanel onAnalyze={analyze} loading={false} />
        )}

        {/* Loading */}
        {appState === 'loading' && (
          <div className="flex flex-col items-center justify-center py-32 space-y-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-4 border-gray-800" />
              <div className="w-20 h-20 rounded-full border-4 border-brand-500 border-t-transparent animate-spin absolute inset-0" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-brand-400" />
              </div>
            </div>
            <div className="text-center">
              <p className="text-white font-semibold text-lg">{loadingMsg}</p>
              <p className="text-gray-500 text-sm mt-1">Analyzing {postCount} posts with Claude AI</p>
            </div>
            <div className="flex gap-1">
              {[0,1,2].map(i => (
                <div
                  key={i}
                  className="w-2 h-2 bg-brand-500 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {appState === 'error' && (
          <div className="max-w-lg mx-auto text-center py-20 space-y-4">
            <div className="w-16 h-16 bg-red-900/30 rounded-full flex items-center justify-center mx-auto">
              <span className="text-3xl">⚠️</span>
            </div>
            <h2 className="text-xl font-bold text-white">Analysis Failed</h2>
            <p className="text-gray-400 text-sm">{errorMsg}</p>
            {errorMsg.includes('fetch') || errorMsg.includes('Failed') ? (
              <p className="text-yellow-400 text-xs">
                Make sure the backend is running: <code className="bg-gray-800 px-1 rounded">cd backend && npm run dev</code>
              </p>
            ) : null}
            <button
              onClick={() => setAppState('upload')}
              className="px-6 py-3 bg-brand-600 hover:bg-brand-500 rounded-xl text-white font-medium transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Result */}
        {appState === 'result' && result && (
          <Dashboard
            result={result}
            postCount={postCount}
            onReset={() => { setResult(null); setAppState('upload'); }}
          />
        )}
      </main>
    </div>
  );
}
