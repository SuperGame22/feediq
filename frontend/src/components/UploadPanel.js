import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useState } from 'react';
import Papa from 'papaparse';
import { Upload, FileText, AlertCircle, ChevronDown, ChevronUp, Info } from 'lucide-react';
export default function UploadPanel({ onAnalyze, loading }) {
    const [dragOver, setDragOver] = useState(false);
    const [fileName, setFileName] = useState('');
    const [posts, setPosts] = useState([]);
    const [error, setError] = useState('');
    const [accountHandle, setAccountHandle] = useState('');
    const [niche, setNiche] = useState('');
    const [goal, setGoal] = useState('');
    const [showPreview, setShowPreview] = useState(false);
    const processFile = useCallback((file) => {
        setError('');
        setFileName(file.name);
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                if (results.data.length === 0) {
                    setError('No data found in CSV. Make sure the file has headers and rows.');
                    return;
                }
                if (results.data.length < 5) {
                    setError(`Only ${results.data.length} posts found. For meaningful analysis, export at least 30 posts (60–90 days recommended).`);
                    return;
                }
                setPosts(results.data);
            },
            error: (err) => setError(`Parse error: ${err.message}`),
        });
    }, []);
    const onDrop = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file?.name.endsWith('.csv'))
            processFile(file);
        else
            setError('Please upload a .csv file');
    }, [processFile]);
    const onFileInput = (e) => {
        const file = e.target.files?.[0];
        if (file)
            processFile(file);
    };
    const handleSubmit = () => {
        if (posts.length === 0) {
            setError('Upload your Instagram CSV first. We cannot fetch data from a handle alone.');
            return;
        }
        onAnalyze(posts, { accountHandle, niche, goal });
    };
    const headers = posts.length > 0 ? Object.keys(posts[0]) : [];
    const postQuality = posts.length >= 30 ? 'good' : posts.length >= 15 ? 'ok' : posts.length > 0 ? 'low' : null;
    return (_jsxs("div", { className: "max-w-2xl mx-auto space-y-6", children: [_jsxs("div", { className: "p-4 bg-gray-900/60 border border-gray-800 rounded-2xl space-y-2", children: [_jsxs("div", { className: "flex items-center gap-2 text-gray-300 font-medium text-sm", children: [_jsx(Info, { className: "w-4 h-4 text-brand-400" }), "How to export your Instagram data"] }), _jsxs("ol", { className: "text-gray-400 text-sm space-y-1 ml-6 list-decimal", children: [_jsxs("li", { children: ["Go to ", _jsx("span", { className: "text-white", children: "business.facebook.com" }), " \u2192 Your Instagram account"] }), _jsxs("li", { children: ["Click ", _jsx("span", { className: "text-white", children: "Content" }), " \u2192 ", _jsx("span", { className: "text-white", children: "Posts" })] }), _jsxs("li", { children: ["Set date range to ", _jsx("span", { className: "text-white", children: "last 90 days" })] }), _jsxs("li", { children: ["Click ", _jsx("span", { className: "text-white", children: "Export" }), " \u2192 Download CSV"] }), _jsx("li", { children: "Drop the file below" })] }), _jsx("p", { className: "text-gray-600 text-xs ml-6", children: "30\u201350 posts gives the best analysis. 10 or fewer is too thin." })] }), _jsxs("div", { onDrop: onDrop, onDragOver: (e) => { e.preventDefault(); setDragOver(true); }, onDragLeave: () => setDragOver(false), className: `relative border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer
          ${dragOver ? 'border-brand-400 bg-brand-900/20' : posts.length > 0 ? 'border-green-700 bg-green-900/10' : 'border-gray-700 hover:border-gray-500 bg-gray-900/50'}`, onClick: () => document.getElementById('fileInput')?.click(), children: [_jsx("input", { id: "fileInput", type: "file", accept: ".csv", className: "hidden", onChange: onFileInput }), posts.length > 0 ? (_jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "w-14 h-14 bg-green-500/20 rounded-full flex items-center justify-center mx-auto", children: _jsx(FileText, { className: "w-7 h-7 text-green-400" }) }), _jsx("p", { className: "text-green-400 font-semibold", children: fileName }), _jsxs("p", { className: "text-gray-400 text-sm", children: [posts.length, " posts loaded \u2014 click to replace"] })] })) : (_jsxs("div", { className: "space-y-3", children: [_jsx("div", { className: "w-14 h-14 bg-gray-800 rounded-full flex items-center justify-center mx-auto", children: _jsx(Upload, { className: "w-7 h-7 text-gray-400" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-white font-semibold", children: "Drop your Instagram CSV here" }), _jsx("p", { className: "text-gray-400 text-sm mt-1", children: "or click to browse" })] }), _jsx("p", { className: "text-gray-600 text-xs", children: "Only .csv files from Meta Business Suite" })] }))] }), postQuality && (_jsxs("div", { className: `p-3 rounded-xl border text-sm flex items-center gap-2
          ${postQuality === 'good' ? 'bg-green-900/20 border-green-700/40 text-green-300' :
                    postQuality === 'ok' ? 'bg-yellow-900/20 border-yellow-700/40 text-yellow-300' :
                        'bg-orange-900/20 border-orange-700/40 text-orange-300'}`, children: [_jsx("span", { children: postQuality === 'good' ? '✅' : postQuality === 'ok' ? '⚠️' : '⚠️' }), postQuality === 'good' && `${posts.length} posts — great sample size for accurate analysis`, postQuality === 'ok' && `${posts.length} posts — analysis will work but 30+ is better. Export more if you can.`, postQuality === 'low' && `${posts.length} posts — very thin. Try to export at least 30 posts for meaningful patterns.`] })), error && (_jsxs("div", { className: "flex items-center gap-2 p-3 bg-red-900/30 border border-red-700 rounded-xl text-red-300 text-sm", children: [_jsx(AlertCircle, { className: "w-4 h-4 shrink-0" }), error] })), posts.length > 0 && (_jsxs("div", { className: "space-y-4 p-5 bg-gray-900/60 rounded-2xl border border-gray-800", children: [_jsxs("h3", { className: "text-sm font-semibold text-gray-300 uppercase tracking-wider", children: ["About This Account ", _jsx("span", { className: "text-gray-600 font-normal normal-case", children: "(optional but improves analysis)" })] }), _jsxs("div", { className: "grid grid-cols-1 gap-3 sm:grid-cols-3", children: [_jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 block mb-1", children: "Instagram Handle" }), _jsx("input", { type: "text", placeholder: "@handle", value: accountHandle, onChange: (e) => setAccountHandle(e.target.value), className: "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 block mb-1", children: "Niche / Industry" }), _jsx("input", { type: "text", placeholder: "e.g. Hair, Fashion, Wellness", value: niche, onChange: (e) => setNiche(e.target.value), className: "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "text-xs text-gray-500 block mb-1", children: "Primary Goal" }), _jsx("input", { type: "text", placeholder: "e.g. Grow followers, sell product", value: goal, onChange: (e) => setGoal(e.target.value), className: "w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500" })] })] })] })), posts.length > 0 && (_jsxs("button", { onClick: () => setShowPreview(!showPreview), className: "flex items-center gap-1 text-gray-400 hover:text-gray-200 text-sm mx-auto", children: [showPreview ? _jsx(ChevronUp, { className: "w-4 h-4" }) : _jsx(ChevronDown, { className: "w-4 h-4" }), showPreview ? 'Hide' : 'Preview', " data (", posts.length, " posts, ", headers.length, " columns)"] })), showPreview && posts.length > 0 && (_jsxs("div", { className: "overflow-x-auto rounded-xl border border-gray-800 scrollbar-thin", children: [_jsxs("table", { className: "text-xs w-full", children: [_jsx("thead", { children: _jsx("tr", { className: "bg-gray-800/80", children: headers.map(h => (_jsx("th", { className: "px-3 py-2 text-left text-gray-400 font-medium whitespace-nowrap", children: h }, h))) }) }), _jsx("tbody", { children: posts.slice(0, 5).map((row, i) => (_jsx("tr", { className: "border-t border-gray-800 hover:bg-gray-800/30", children: headers.map(h => (_jsx("td", { className: "px-3 py-2 text-gray-300 whitespace-nowrap max-w-xs truncate", children: row[h] || '—' }, h))) }, i))) })] }), posts.length > 5 && (_jsxs("p", { className: "text-center text-gray-600 text-xs py-2", children: ["...and ", posts.length - 5, " more rows"] }))] })), _jsx("button", { onClick: handleSubmit, disabled: loading || posts.length === 0, className: `w-full py-4 rounded-2xl font-semibold text-lg transition-all
          ${loading || posts.length === 0
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-lg shadow-brand-900/30 hover:shadow-brand-900/50 hover:scale-[1.01] active:scale-[0.99]'}`, children: loading ? (_jsxs("span", { className: "flex items-center justify-center gap-2", children: [_jsxs("svg", { className: "animate-spin w-5 h-5", fill: "none", viewBox: "0 0 24 24", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" })] }), "Analyzing ", posts.length, " posts with AI\u2026"] })) : posts.length > 0 ? (`Analyze ${posts.length} Posts`) : ('Upload CSV to Analyze') })] }));
}
