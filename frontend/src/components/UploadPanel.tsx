import React, { useCallback, useState } from 'react';
import Papa from 'papaparse';
import { Upload, FileText, AlertCircle, ChevronDown, ChevronUp, Info } from 'lucide-react';
import type { PostRow } from '../types';

interface Props {
  onAnalyze: (posts: PostRow[], meta: { accountHandle: string; niche: string; goal: string }) => void;
  loading: boolean;
}

export default function UploadPanel({ onAnalyze, loading }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState('');
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [error, setError] = useState('');
  const [accountHandle, setAccountHandle] = useState('');
  const [niche, setNiche] = useState('');
  const [goal, setGoal] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const processFile = useCallback((file: File) => {
    setError('');
    setFileName(file.name);
    Papa.parse<PostRow>(file, {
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

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith('.csv')) processFile(file);
    else setError('Please upload a .csv file');
  }, [processFile]);

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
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

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      {/* How to export instructions */}
      <div className="p-4 bg-gray-900/60 border border-gray-800 rounded-2xl space-y-2">
        <div className="flex items-center gap-2 text-gray-300 font-medium text-sm">
          <Info className="w-4 h-4 text-brand-400" />
          How to export your Instagram data
        </div>
        <ol className="text-gray-400 text-sm space-y-1 ml-6 list-decimal">
          <li>Go to <span className="text-white">business.facebook.com</span> → Your Instagram account</li>
          <li>Click <span className="text-white">Content</span> → <span className="text-white">Posts</span></li>
          <li>Set date range to <span className="text-white">last 90 days</span></li>
          <li>Click <span className="text-white">Export</span> → Download CSV</li>
          <li>Drop the file below</li>
        </ol>
        <p className="text-gray-600 text-xs ml-6">30–50 posts gives the best analysis. 10 or fewer is too thin.</p>
      </div>

      {/* Drop zone */}
      <div
        onDrop={onDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer
          ${dragOver ? 'border-brand-400 bg-brand-900/20' : posts.length > 0 ? 'border-green-700 bg-green-900/10' : 'border-gray-700 hover:border-gray-500 bg-gray-900/50'}`}
        onClick={() => document.getElementById('fileInput')?.click()}
      >
        <input id="fileInput" type="file" accept=".csv" className="hidden" onChange={onFileInput} />

        {posts.length > 0 ? (
          <div className="space-y-2">
            <div className="w-14 h-14 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-7 h-7 text-green-400" />
            </div>
            <p className="text-green-400 font-semibold">{fileName}</p>
            <p className="text-gray-400 text-sm">{posts.length} posts loaded — click to replace</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="w-14 h-14 bg-gray-800 rounded-full flex items-center justify-center mx-auto">
              <Upload className="w-7 h-7 text-gray-400" />
            </div>
            <div>
              <p className="text-white font-semibold">Drop your Instagram CSV here</p>
              <p className="text-gray-400 text-sm mt-1">or click to browse</p>
            </div>
            <p className="text-gray-600 text-xs">Only .csv files from Meta Business Suite</p>
          </div>
        )}
      </div>

      {/* Data quality indicator */}
      {postQuality && (
        <div className={`p-3 rounded-xl border text-sm flex items-center gap-2
          ${postQuality === 'good' ? 'bg-green-900/20 border-green-700/40 text-green-300' :
            postQuality === 'ok' ? 'bg-yellow-900/20 border-yellow-700/40 text-yellow-300' :
            'bg-orange-900/20 border-orange-700/40 text-orange-300'}`}
        >
          <span>{postQuality === 'good' ? '✅' : postQuality === 'ok' ? '⚠️' : '⚠️'}</span>
          {postQuality === 'good' && `${posts.length} posts — great sample size for accurate analysis`}
          {postQuality === 'ok' && `${posts.length} posts — analysis will work but 30+ is better. Export more if you can.`}
          {postQuality === 'low' && `${posts.length} posts — very thin. Try to export at least 30 posts for meaningful patterns.`}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-900/30 border border-red-700 rounded-xl text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Metadata */}
      {posts.length > 0 && (
        <div className="space-y-4 p-5 bg-gray-900/60 rounded-2xl border border-gray-800">
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">About This Account <span className="text-gray-600 font-normal normal-case">(optional but improves analysis)</span></h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Instagram Handle</label>
              <input
                type="text"
                placeholder="@handle"
                value={accountHandle}
                onChange={(e) => setAccountHandle(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Niche / Industry</label>
              <input
                type="text"
                placeholder="e.g. Hair, Fashion, Wellness"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Primary Goal</label>
              <input
                type="text"
                placeholder="e.g. Grow followers, sell product"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Preview toggle */}
      {posts.length > 0 && (
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="flex items-center gap-1 text-gray-400 hover:text-gray-200 text-sm mx-auto"
        >
          {showPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {showPreview ? 'Hide' : 'Preview'} data ({posts.length} posts, {headers.length} columns)
        </button>
      )}

      {showPreview && posts.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-gray-800 scrollbar-thin">
          <table className="text-xs w-full">
            <thead>
              <tr className="bg-gray-800/80">
                {headers.map(h => (
                  <th key={h} className="px-3 py-2 text-left text-gray-400 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {posts.slice(0, 5).map((row, i) => (
                <tr key={i} className="border-t border-gray-800 hover:bg-gray-800/30">
                  {headers.map(h => (
                    <td key={h} className="px-3 py-2 text-gray-300 whitespace-nowrap max-w-xs truncate">{row[h] || '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {posts.length > 5 && (
            <p className="text-center text-gray-600 text-xs py-2">...and {posts.length - 5} more rows</p>
          )}
        </div>
      )}

      {/* Analyze button */}
      <button
        onClick={handleSubmit}
        disabled={loading || posts.length === 0}
        className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all
          ${loading || posts.length === 0
            ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-lg shadow-brand-900/30 hover:shadow-brand-900/50 hover:scale-[1.01] active:scale-[0.99]'
          }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Analyzing {posts.length} posts with AI…
          </span>
        ) : posts.length > 0 ? (
          `Analyze ${posts.length} Posts`
        ) : (
          'Upload CSV to Analyze'
        )}
      </button>
    </div>
  );
}
