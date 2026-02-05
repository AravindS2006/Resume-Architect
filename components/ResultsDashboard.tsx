import React from 'react';
import { AnalysisResult } from '../types';
import RadialScore from './RadialScore';
import { CheckCircle2, AlertOctagon, XCircle, ListTodo, Sparkles, Activity, Search, BookOpen } from 'lucide-react';

interface ResultsDashboardProps {
  result: AnalysisResult;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ result }) => {
  return (
    <div className="w-full space-y-6 animate-in fade-in duration-1000 slide-in-from-bottom-8">
      
      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Main Score - Large Square */}
        <div className="md:col-span-4 lg:col-span-3 min-h-[300px] glass-panel rounded-3xl p-1 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          <div className="h-full bg-neutral-900/40 rounded-[22px] p-6 flex flex-col items-center justify-between">
            <div className="w-full flex justify-between items-center text-neutral-400">
               <h3 className="text-sm font-medium tracking-wide uppercase">Performance</h3>
               <Activity size={16} />
            </div>
            <RadialScore score={result.score} />
            <p className="text-center text-neutral-500 text-xs leading-relaxed max-w-[200px]">
              Based on ATS keywords, readability, and content relevance.
            </p>
          </div>
        </div>

        {/* Executive Summary - Wide Rectangle */}
        <div className="md:col-span-8 lg:col-span-9 glass-panel rounded-3xl p-1 relative group">
          <div className="h-full bg-neutral-900/40 rounded-[22px] p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <Sparkles size={20} className="text-blue-400" />
              </div>
              <h3 className="text-xl font-medium text-white tracking-tight">Executive Summary</h3>
            </div>
            <p className="text-neutral-300 leading-relaxed text-lg font-light">
              {result.summary}
            </p>
            
            <div className="mt-8 pt-6 border-t border-white/5 flex flex-wrap gap-4">
               {result.missingKeywords.length > 0 ? (
                 <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-sm text-neutral-500 font-mono uppercase">Missing Keywords:</span>
                    {result.missingKeywords.slice(0, 6).map((kw, i) => (
                      <span key={i} className="px-3 py-1.5 bg-red-500/5 text-red-400 border border-red-500/10 rounded-md text-xs font-mono">
                        {kw}
                      </span>
                    ))}
                    {result.missingKeywords.length > 6 && (
                      <span className="text-xs text-neutral-600">+{result.missingKeywords.length - 6} more</span>
                    )}
                 </div>
               ) : (
                 <div className="flex items-center gap-2 text-green-400 bg-green-500/5 px-4 py-2 rounded-full border border-green-500/10">
                   <CheckCircle2 size={16} />
                   <span className="text-sm">Keyword optimized</span>
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Breakdown Columns */}
        <div className="md:col-span-6 glass-panel rounded-3xl p-1 min-h-[400px]">
          <div className="h-full bg-neutral-900/40 rounded-[22px] p-8">
            <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
              <BookOpen size={18} className="text-neutral-400" />
              Analysis Detail
            </h3>
            
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-green-400 mb-3 uppercase tracking-wider text-[10px]">Key Strengths</h4>
                <ul className="space-y-3">
                  {result.strengths.map((s, i) => (
                    <li key={i} className="text-neutral-300 text-sm flex items-start gap-3">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-green-500 shrink-0 shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 border-t border-white/5">
                <h4 className="text-sm font-semibold text-red-400 mb-3 uppercase tracking-wider text-[10px]">Areas for Improvement</h4>
                 <ul className="space-y-3">
                  {result.weaknesses.map((w, i) => (
                    <li key={i} className="text-neutral-300 text-sm flex items-start gap-3">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 shadow-[0_0_8px_rgba(248,113,113,0.5)]" />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Actionable Suggestions */}
        <div className="md:col-span-6 glass-panel rounded-3xl p-1 min-h-[400px]">
          <div className="h-full bg-neutral-900/40 rounded-[22px] p-8 flex flex-col">
            <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
              <ListTodo size={18} className="text-neutral-400" />
              Recommended Actions
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar -mr-4">
              {result.detailedSuggestions.map((item, idx) => (
                <div key={idx} className="group p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all duration-300">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">{item.section}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-medium ${
                      item.priority === 'High' ? 'text-red-300 bg-red-500/10' :
                      item.priority === 'Medium' ? 'text-amber-300 bg-amber-500/10' :
                      'text-blue-300 bg-blue-500/10'
                    }`}>
                      {item.priority}
                    </span>
                  </div>
                  <p className="text-neutral-300 text-sm leading-relaxed">{item.suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Grammar & Nitpicks */}
        {result.grammarIssues.length > 0 && (
          <div className="md:col-span-12 glass-panel rounded-3xl p-1">
             <div className="bg-neutral-900/40 rounded-[22px] p-8">
              <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                <Search size={18} className="text-neutral-400" />
                Refinement Opportunities
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {result.grammarIssues.map((issue, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-white/5 bg-black/20 hover:border-white/10 transition-colors">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                      <span className="text-xs text-neutral-500 line-through truncate max-w-[200px]">{issue.original}</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                      <span className="text-sm text-green-200 font-medium">{issue.suggestion}</span>
                    </div>
                    <p className="text-xs text-neutral-600 pl-3.5 border-l border-white/5">{issue.reason}</p>
                  </div>
                ))}
              </div>
             </div>
          </div>
        )}
        
      </div>
    </div>
  );
};

export default ResultsDashboard;