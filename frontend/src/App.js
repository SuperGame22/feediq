import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { BarChart2, Instagram, Sparkles } from 'lucide-react';
import UploadPanel from './components/UploadPanel';
import Dashboard from './components/Dashboard';
export default function App() {
    const [appState, setAppState] = useState('upload');
    const [result, setResult] = useState(null);
    const [postCount, setPostCount] = useState(0);
    const [errorMsg, setErrorMsg] = useState('');
    const [loadingMsg, setLoadingMsg] = useState('Analyzing your posts…');
    const analyze = async (posts, meta) => {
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
        }
        catch (err) {
            clearInterval(msgInterval);
            setErrorMsg(String(err));
            setAppState('error');
        }
    };
    const analyzeFile = async (file, meta) => {
        setAppState('loading');
        setErrorMsg('');
        const form = new FormData();
        form.append('file', file);
        form.append('accountHandle', meta.accountHandle);
        form.append('niche', meta.niche);
        form.append('goal', meta.goal);
        try {
            const res = await fetch('/api/analyze/upload', { method: 'POST', body: form });
            if (!res.ok)
                throw new Error(`Server error ${res.status}`);
            const data = await res.json();
            setResult(data.analysis);
            setPostCount(data.postCount);
            setAppState('result');
        }
        catch (err) {
            setErrorMsg(String(err));
            setAppState('error');
        }
    };
    void analyzeFile; // available for future file-direct upload
    return (_jsxs("div", { className: "min-h-screen bg-gray-950", children: [_jsx("header", { className: "border-b border-gray-800/60 bg-gray-950/80 backdrop-blur sticky top-0 z-10", children: _jsxs("div", { className: "max-w-5xl mx-auto px-4 py-3 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "w-8 h-8 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center", children: _jsx(BarChart2, { className: "w-4 h-4 text-white" }) }), _jsxs("div", { children: [_jsx("span", { className: "font-bold text-white text-lg", children: "FeedIQ" }), _jsx("span", { className: "text-gray-500 text-xs ml-2", children: "by AI" })] })] }), _jsxs("div", { className: "flex items-center gap-1.5 text-xs text-gray-500", children: [_jsx(Instagram, { className: "w-3.5 h-3.5" }), "Instagram Analyzer"] })] }) }), _jsxs("main", { className: "max-w-5xl mx-auto px-4 py-8", children: [appState === 'upload' && (_jsxs("div", { className: "text-center mb-10", children: [_jsxs("div", { className: "inline-flex items-center gap-2 px-3 py-1.5 bg-brand-900/40 border border-brand-700/40 rounded-full text-brand-300 text-xs mb-4", children: [_jsx(Sparkles, { className: "w-3.5 h-3.5" }), "Powered by Claude AI"] }), _jsx("h1", { className: "text-4xl font-bold text-white mb-3", children: "Decode Your Instagram Algorithm" }), _jsx("p", { className: "text-gray-400 text-lg max-w-xl mx-auto", children: "Upload your post data and get AI-powered insights on what the algorithm rewards, what's trending, and exactly what to post next." })] })), appState === 'upload' && (_jsx(UploadPanel, { onAnalyze: analyze, loading: false })), appState === 'loading' && (_jsxs("div", { className: "flex flex-col items-center justify-center py-32 space-y-6", children: [_jsxs("div", { className: "relative", children: [_jsx("div", { className: "w-20 h-20 rounded-full border-4 border-gray-800" }), _jsx("div", { className: "w-20 h-20 rounded-full border-4 border-brand-500 border-t-transparent animate-spin absolute inset-0" }), _jsx("div", { className: "absolute inset-0 flex items-center justify-center", children: _jsx(Sparkles, { className: "w-7 h-7 text-brand-400" }) })] }), _jsxs("div", { className: "text-center", children: [_jsx("p", { className: "text-white font-semibold text-lg", children: loadingMsg }), _jsxs("p", { className: "text-gray-500 text-sm mt-1", children: ["Analyzing ", postCount, " posts with Claude AI"] })] }), _jsx("div", { className: "flex gap-1", children: [0, 1, 2].map(i => (_jsx("div", { className: "w-2 h-2 bg-brand-500 rounded-full animate-bounce", style: { animationDelay: `${i * 0.15}s` } }, i))) })] })), appState === 'error' && (_jsxs("div", { className: "max-w-lg mx-auto text-center py-20 space-y-4", children: [_jsx("div", { className: "w-16 h-16 bg-red-900/30 rounded-full flex items-center justify-center mx-auto", children: _jsx("span", { className: "text-3xl", children: "\u26A0\uFE0F" }) }), _jsx("h2", { className: "text-xl font-bold text-white", children: "Analysis Failed" }), _jsx("p", { className: "text-gray-400 text-sm", children: errorMsg }), errorMsg.includes('fetch') || errorMsg.includes('Failed') ? (_jsxs("p", { className: "text-yellow-400 text-xs", children: ["Make sure the backend is running: ", _jsx("code", { className: "bg-gray-800 px-1 rounded", children: "cd backend && npm run dev" })] })) : null, _jsx("button", { onClick: () => setAppState('upload'), className: "px-6 py-3 bg-brand-600 hover:bg-brand-500 rounded-xl text-white font-medium transition-colors", children: "Try Again" })] })), appState === 'result' && result && (_jsx(Dashboard, { result: result, postCount: postCount, onReset: () => { setResult(null); setAppState('upload'); } }))] })] }));
}
