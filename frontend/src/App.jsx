import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [jobDescription, setJobDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [theme, setTheme] = useState('dark');

  const isDark = theme === 'dark';
  const safeResults = Array.isArray(results) ? results : [];
  const safeHistory = Array.isArray(history) ? history : [];
  const shellClass = isDark
    ? 'relative min-h-screen overflow-hidden bg-slate-950 text-slate-100 transition-colors duration-500'
    : 'relative min-h-screen overflow-hidden bg-slate-50 text-slate-800 transition-colors duration-500';
  const cardClass = isDark
    ? 'relative overflow-hidden rounded-[28px] border border-white/10 bg-slate-900/70 p-6 shadow-[0_25px_80px_rgba(2,8,23,0.42)] backdrop-blur-2xl transition-all duration-500 ease-out'
    : 'relative overflow-hidden rounded-[28px] border border-white/70 bg-white/70 p-6 shadow-[0_25px_80px_rgba(15,23,42,0.10)] backdrop-blur-2xl transition-all duration-500 ease-out';
  const surfaceClass = isDark
    ? 'rounded-2xl border border-slate-800/80 bg-slate-950/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all duration-300'
    : 'rounded-2xl border border-slate-200/80 bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition-all duration-300';
  const inputClass = isDark
    ? 'w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 outline-none transition-all duration-300 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30'
    : 'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-400/20';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';
  const subtleText = isDark ? 'text-slate-300' : 'text-slate-600';
  const pillClass = isDark
    ? 'rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300'
    : 'rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700';
  const heroAccent = isDark ? 'bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-500' : 'bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500';
  const formAccent = isDark ? 'bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-500' : 'bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-600';
  const guideAccent = isDark ? 'bg-gradient-to-r from-fuchsia-500 via-violet-500 to-indigo-500' : 'bg-gradient-to-r from-fuchsia-500 via-violet-500 to-indigo-500';
  const resultsAccent = isDark ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500' : 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500';
  const historyAccent = isDark ? 'bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500' : 'bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500';

  useEffect(() => {
    const savedTheme = localStorage.getItem('ats-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    } else {
      setTheme('light');
    }
  }, []);

  useEffect(() => {
    document.body.classList.remove('theme-light', 'theme-dark');
    document.body.classList.add(isDark ? 'theme-dark' : 'theme-light');
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    localStorage.setItem('ats-theme', theme);
  }, [isDark, theme]);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await axios.get('/api/history');
        setHistory(response.data || []);
      } catch (err) {
        console.error('Failed to load history', err);
      }
    };

    loadHistory();
  }, []);

  const handleFileChange = (event) => {
    setFiles(Array.from(event.target.files));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!files.length || !jobDescription.trim()) {
      setError('Please add resumes and a job description.');
      return;
    }

    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('jobDescription', jobDescription);
    files.forEach((file) => formData.append('resumes', file));

    try {
      const response = await axios.post('/api/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResults(response.data.results || []);
      const responseHistory = await axios.get('/api/history');
      setHistory(responseHistory.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Scanning failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={shellClass}>
      <div className="pointer-events-none absolute inset-0">
        <div className={`absolute left-[-8rem] top-[-6rem] h-48 w-48 rounded-full blur-3xl opacity-40 ${isDark ? 'bg-cyan-500/20' : 'bg-cyan-300/30'}`} />
        <div className={`absolute bottom-[-6rem] right-[-8rem] h-56 w-56 rounded-full blur-3xl opacity-40 ${isDark ? 'bg-violet-500/20' : 'bg-fuchsia-300/30'}`} />
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className={`${cardClass} overflow-hidden`}>
          <div className={`absolute inset-x-0 top-0 h-1 ${heroAccent}`} />
          <div className={`absolute right-[-2rem] top-[-2rem] h-28 w-28 rounded-full blur-3xl ${isDark ? 'bg-cyan-400/10' : 'bg-sky-200/50'}`} />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <p className={`text-sm font-semibold uppercase tracking-[0.32em] ${isDark ? 'text-cyan-400' : 'text-indigo-600'}`}>
                ATS Resume Scanner
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Evaluate multiple resumes with clarity and confidence
              </h1>
              <p className={`mt-4 text-lg ${subtleText}`}>
                Upload candidate resumes, paste a target job description, and receive ATS-friendly scoring with actionable keyword guidance.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${isDark ? 'border-slate-700 bg-slate-950/70 text-slate-100 hover:border-cyan-500 hover:bg-slate-900' : 'border-slate-200 bg-white/80 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50'}`}
            >
              {isDark ? '☀️ Light mode' : '🌙 Dark mode'}
            </button>
          </div>

          <div className={`mt-6 grid gap-3 rounded-2xl border p-4 sm:grid-cols-3 ${isDark ? 'border-slate-800/80 bg-slate-950/70' : 'border-slate-200/80 bg-slate-50/80'}`}>
            <div>
              <p className={`text-sm ${mutedText}`}>Keyword coverage</p>
              <p className="mt-1 text-lg font-semibold">Instant diagnostics</p>
            </div>
            <div>
              <p className={`text-sm ${mutedText}`}>Resume volume</p>
              <p className="mt-1 text-lg font-semibold">Batch review</p>
            </div>
            <div>
              <p className={`text-sm ${mutedText}`}>Decision support</p>
              <p className="mt-1 text-lg font-semibold">Clear recommendations</p>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <form onSubmit={handleSubmit} className={`${cardClass} overflow-hidden`}>
            <div className={`absolute inset-x-0 top-0 h-1 ${formAccent}`} />
            <div className={`absolute bottom-[-1.5rem] left-[-1.5rem] h-24 w-24 rounded-full blur-3xl ${isDark ? 'bg-emerald-400/10' : 'bg-emerald-200/40'}`} />
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Scan inputs</h2>
                <p className={`mt-1 text-sm ${subtleText}`}>Add the role details and the resumes you want to review.</p>
              </div>
              <span className={pillClass}>Ready</span>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label className={`mb-2 block text-sm font-medium ${subtleText}`}>Job description</label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows="8"
                  placeholder="Paste the job description here..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className={`mb-2 block text-sm font-medium ${subtleText}`}>Upload resumes</label>
                <div className={`rounded-2xl border border-dashed p-4 ${isDark ? 'border-slate-700 bg-slate-950/60' : 'border-indigo-200 bg-slate-50/90'}`}>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.docx,.txt,.png,.jpg,.jpeg,.webp"
                    onChange={handleFileChange}
                    className={`block w-full text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}
                  />
                  <p className={`mt-2 text-sm ${mutedText}`}>Supported formats: PDF, DOCX, TXT, PNG, JPG, JPEG, WEBP</p>
                </div>
                {files.length ? <p className={`mt-2 text-sm ${subtleText}`}>{files.length} file{files.length > 1 ? 's' : ''} selected</p> : null}
              </div>

              {error ? <p className={`rounded-2xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-500`}>{error}</p> : null}

              <button
                type="submit"
                disabled={loading}
                className={`w-full rounded-2xl px-4 py-3 font-semibold text-white transition ${isDark ? 'bg-gradient-to-r from-cyan-500 via-sky-500 to-violet-500 hover:from-cyan-400 hover:via-sky-400 hover:to-violet-400 disabled:cursor-not-allowed disabled:opacity-70' : 'bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 hover:from-cyan-500 hover:via-sky-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-70'}`}
              >
                {loading ? 'Scanning resumes...' : 'Scan resumes'}
              </button>
            </div>
          </form>

          <div className="space-y-6">
            <div className={`${cardClass} overflow-hidden`}>
              <div className={`absolute inset-x-0 top-0 h-1 ${guideAccent}`} />
              <h2 className="text-xl font-semibold">How it works</h2>
              <ul className={`mt-4 space-y-3 text-sm ${subtleText}`}>
                <li>• Extracts text from PDF, DOCX, TXT, and image-based resumes</li>
                <li>• Compares resume content against the job description</li>
                <li>• Scores each resume based on keyword relevance and structure</li>
                <li>• Suggests missing skills and formatting improvements</li>
              </ul>
            </div>

            <div className={`${cardClass} overflow-hidden`}>
              <div className={`absolute inset-x-0 top-0 h-1 ${resultsAccent}`} />
              <h2 className="text-xl font-semibold">Results</h2>
              {safeResults.length ? (
                <div className="mt-4 space-y-4">
                  {safeResults.map((item, index) => {
                    const matchedKeywords = Array.isArray(item?.matchedKeywords) ? item.matchedKeywords : [];
                    const missingKeywords = Array.isArray(item?.missingKeywords) ? item.missingKeywords : [];
                    const issues = Array.isArray(item?.issues) ? item.issues : [];
                    const score = typeof item?.score === 'number' ? item.score : 0;

                    return (
                      <div key={index} className={`${surfaceClass} p-4 hover:-translate-y-0.5 hover:shadow-lg`}>
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-medium">{item?.fileName || 'Unnamed file'}</h3>
                          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${score >= 80 ? 'bg-emerald-500/15 text-emerald-500' : score >= 60 ? 'bg-amber-500/15 text-amber-500' : 'bg-rose-500/15 text-rose-500'}`}>
                            {score}/100
                          </span>
                        </div>
                        <p className={`mt-2 text-sm ${mutedText}`}>{item?.summary || 'No summary available.'}</p>
                        <div className={`mt-3 text-sm ${subtleText}`}>
                          <p><span className={`font-semibold ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`}>Matched:</span> {matchedKeywords.join(', ') || 'None'}</p>
                          <p className="mt-2"><span className={`font-semibold ${isDark ? 'text-amber-300' : 'text-amber-600'}`}>Missing:</span> {missingKeywords.join(', ') || 'None'}</p>
                        </div>
                        <ul className={`mt-3 list-disc space-y-1 pl-5 text-sm ${mutedText}`}>
                          {issues.length ? issues.map((issue, i) => <li key={i}>{issue}</li>) : <li>No issues reported.</li>}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className={`mt-4 text-sm ${mutedText}`}>Upload resumes and submit to see ATS scores here.</p>
              )}
            </div>

            <div className={`${cardClass} overflow-hidden`}>
              <div className={`absolute inset-x-0 top-0 h-1 ${historyAccent}`} />
              <h2 className="text-xl font-semibold">Recent scan history</h2>
              {safeHistory.length ? (
                <div className="mt-4 space-y-3">
                  {safeHistory.map((item, index) => {
                    const jobDescription = typeof item?.jobDescription === 'string' ? item.jobDescription : '';
                    const resultItems = Array.isArray(item?.results) ? item.results : [];
                    const createdAt = item?.createdAt ? new Date(item.createdAt).toLocaleString() : 'Recently scanned';

                    return (
                      <div key={item?._id || index} className={`${surfaceClass} p-4 hover:-translate-y-0.5 hover:shadow-lg`}>
                        <p className={`text-sm font-medium ${isDark ? 'text-cyan-300' : 'text-cyan-600'}`}>{createdAt}</p>
                        <p className={`mt-2 text-sm ${subtleText}`}>{jobDescription.slice(0, 120)}{jobDescription.length > 120 ? '...' : ''}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {resultItems.slice(0, 3).map((result, resultIndex) => (
                            <span key={`${item?._id || index}-${resultIndex}`} className={pillClass}>
                              {result?.fileName || 'Resume'}: {result?.score ?? 0}/100
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className={`mt-4 text-sm ${mutedText}`}>No scan history yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
