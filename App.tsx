import React, { useState, useEffect } from 'react';
import { analyzeResume } from './services/geminiService';
import { AnalysisResult, AnalysisStatus } from './types';
import ResultsDashboard from './components/ResultsDashboard';
import { Upload, FileText, Briefcase, Search, ArrowRight, Loader2, Cpu, Key, ChevronRight } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.min.mjs`;

const API_KEY_STORAGE_KEY = 'gemini_api_key_resume_app';

const App = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [resumeText, setResumeText] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isKeyVisible, setIsKeyVisible] = useState(false);

  useEffect(() => {
    if (process.env.API_KEY) {
      setApiKey(process.env.API_KEY);
    } else {
      const storedKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (storedKey) setApiKey(storedKey);
    }
  }, []);

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const key = e.target.value;
    setApiKey(key);
    localStorage.setItem(API_KEY_STORAGE_KEY, key);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
        }
        if (!fullText.trim()) throw new Error("No text found in PDF");
        setResumeText(fullText);
      } catch (err: any) {
        console.error("PDF Parse Error:", err);
        setError("Could not extract text. Ensure it's not a scanned image.");
      }
    } else {
      const reader = new FileReader();
      reader.onload = (event) => setResumeText(event.target?.result as string);
      reader.onerror = () => setError("Failed to read file.");
      reader.readAsText(file); 
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText) return;
    setStatus(AnalysisStatus.ANALYZING);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeResume(resumeText, jobDescription, apiKey);
      setResult(data);
      setStatus(AnalysisStatus.COMPLETE);
    } catch (err: any) {
      setError(err.message || "Analysis failed. Verify API Key.");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const scrollToResults = () => {
    const element = document.getElementById('results-section');
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (result) scrollToResults();
  }, [result]);

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 z-[-1] bg-black">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-900/10 rounded-full blur-[128px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-indigo-900/10 rounded-full blur-[128px]"></div>
      </div>

      {/* Floating Navbar */}
      <div className="fixed top-0 left-0 right-0 z-50 flex justify-center py-6 px-4 pointer-events-none">
        <nav className="glass-panel px-2 py-2 rounded-full flex items-center gap-4 shadow-2xl pointer-events-auto">
          <div className="px-4 py-2 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Cpu size={16} className="text-white" />
            </div>
            <span className="font-semibold text-white tracking-tight">Resume<span className="text-neutral-500">Architect</span></span>
          </div>
          
          <div className="h-6 w-px bg-white/10 mx-2"></div>
          
          <div className="relative group">
            {!process.env.API_KEY && (
              <div className="flex items-center bg-black/30 rounded-full px-3 py-1.5 border border-white/5 focus-within:border-blue-500/50 transition-colors">
                <Key size={14} className="text-neutral-500 mr-2" />
                <input
                  type={isKeyVisible ? "text" : "password"}
                  placeholder="Gemini API Key"
                  value={apiKey}
                  onChange={handleApiKeyChange}
                  className="bg-transparent border-none focus:outline-none text-xs text-neutral-300 w-32 md:w-48 placeholder:text-neutral-600 font-mono"
                />
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Main Layout */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-6 pt-32 pb-20">
        
        {/* Hero */}
        <div className="text-center mb-16 relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-[11px] font-medium text-neutral-400 mb-6 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            POWERED BY GEMINI 3 FLASH
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-white mb-6 text-glow">
            Engineer your <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-blue-400 to-indigo-600">perfect career path.</span>
          </h1>
          <p className="text-lg text-neutral-400 max-w-2xl mx-auto leading-relaxed font-light">
            Upload your resume and get a hyper-realistic analysis against AI industry standards. 
            No generic fluff—just actionable, senior-level feedback.
          </p>
        </div>

        {/* Workspace Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-24">
          
          {/* Left Editor: Resume */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-[24px] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative glass-panel rounded-[22px] flex flex-col h-[500px] overflow-hidden">
              {/* Toolbar */}
              <div className="h-12 border-b border-white/5 bg-black/20 flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
                  </div>
                  <span className="ml-3 text-xs font-mono text-neutral-500">resume.pdf</span>
                </div>
                <label className="cursor-pointer flex items-center gap-2 px-3 py-1 rounded-md bg-white/5 hover:bg-white/10 transition-colors text-xs font-medium text-neutral-300 border border-white/5">
                   <Upload size={12} />
                   Import File
                   <input type="file" accept=".txt,.md,.pdf" className="hidden" onChange={handleResumeUpload} />
                </label>
              </div>
              
              {/* Editor Surface */}
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="// Paste resume content or import PDF..."
                className="flex-1 w-full bg-neutral-900/50 p-6 text-sm text-neutral-200 font-mono resize-none focus:outline-none focus:bg-neutral-900/70 transition-colors leading-relaxed selection:bg-blue-500/30 placeholder:text-neutral-700"
                spellCheck="false"
              />
            </div>
          </div>

          {/* Right Editor: Job Desc */}
          <div className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[24px] blur opacity-10 group-hover:opacity-30 transition duration-1000"></div>
            <div className="relative glass-panel rounded-[22px] flex flex-col h-[500px] overflow-hidden">
               {/* Toolbar */}
               <div className="h-12 border-b border-white/5 bg-black/20 flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-neutral-500">job_description.txt</span>
                </div>
                <div className="text-[10px] text-neutral-600 font-mono uppercase">Optional</div>
              </div>

               {/* Editor Surface */}
               <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="// Paste target job description for keyword mapping..."
                className="flex-1 w-full bg-neutral-900/50 p-6 text-sm text-neutral-200 font-mono resize-none focus:outline-none focus:bg-neutral-900/70 transition-colors leading-relaxed selection:bg-indigo-500/30 placeholder:text-neutral-700"
                spellCheck="false"
              />
            </div>
          </div>

        </div>

        {/* Analyze Action - Floating Center */}
        <div className="flex justify-center -mt-16 mb-24 relative z-10">
          <button
            onClick={handleAnalyze}
            disabled={!resumeText || !apiKey || status === AnalysisStatus.ANALYZING}
            className={`
              group relative px-8 py-4 rounded-full bg-white text-black font-bold text-lg tracking-tight
              shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_-10px_rgba(255,255,255,0.5)]
              disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none
              transition-all duration-300 transform hover:-translate-y-1 active:scale-95 flex items-center gap-3
            `}
          >
             {status === AnalysisStatus.ANALYZING ? (
               <>
                <Loader2 size={20} className="animate-spin text-neutral-600" />
                <span>Analyzing...</span>
               </>
             ) : (
               <>
                <span>Run Analysis</span>
                <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center transform group-hover:rotate-45 transition-transform duration-300">
                  <ArrowRight size={14} />
                </div>
               </>
             )}
          </button>
        </div>

        {/* Error State */}
        {error && (
          <div className="max-w-md mx-auto mb-12 p-4 glass-panel bg-red-500/5 border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            {error}
          </div>
        )}

        {/* Results Section */}
        {result && (
          <div id="results-section" className="scroll-mt-32">
             <div className="flex items-center gap-4 mb-8">
               <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
               <span className="text-sm font-mono text-neutral-500 uppercase tracking-widest">Analysis Report</span>
               <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
             </div>
             <ResultsDashboard result={result} />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="w-full py-8 text-center text-neutral-600 text-xs border-t border-white/5 bg-black/40 backdrop-blur-md">
        <p>SYSTEM STATUS: ONLINE • LATENCY: 24ms • V 2.0.4</p>
      </footer>

    </div>
  );
};

export default App;