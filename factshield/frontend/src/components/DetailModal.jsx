import React from 'react';
import { X, ExternalLink, ShieldCheck, Database, FileText, HelpCircle } from 'lucide-react';

export default function DetailModal({ item, onClose }) {
  if (!item) return null;

  const confidencePct =
    item.confidence !== undefined
      ? Math.round(item.confidence <= 1 ? item.confidence * 100 : item.confidence)
      : item.overallConfidence !== undefined
      ? Math.round(item.overallConfidence <= 1 ? item.overallConfidence * 100 : item.overallConfidence)
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="glass-panel w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-navy-900 shadow-2xl p-6 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Factual Verification Details</h3>
              <p className="text-xs text-slate-400">
                Answer Quality, Claim Audit & Hybrid RAG Evidence Breakdown
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-navy-800 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Claim or Query Overview */}
        <div className="space-y-4">
          {item.question && (
            <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider flex items-center space-x-1.5">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Original Question</span>
              </span>
              <p className="text-sm sm:text-base font-semibold text-slate-100">{item.question}</p>
            </div>
          )}

          {item.generatedResponse && (
            <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-400" />
                <span>Generated LLM Response</span>
              </span>
              <p className="text-sm text-slate-200 leading-relaxed bg-navy-950/70 p-3.5 rounded-lg border border-slate-800/80">
                {item.generatedResponse}
              </p>
            </div>
          )}

          {(item.relevance || item.completeness || item.finalAssessment) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {item.relevance && (
                <div className="glass-card p-3.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Relevance
                  </span>
                  <span className="text-sm font-bold text-blue-300 mt-0.5 block">
                    {item.relevance.status} ({item.relevance.percentage}%)
                  </span>
                </div>
              )}
              {item.completeness && (
                <div className="glass-card p-3.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Completeness
                  </span>
                  <span className="text-sm font-bold text-sky-300 mt-0.5 block">
                    {item.completeness.status} ({item.completeness.percentage}%)
                  </span>
                </div>
              )}
              {item.finalAssessment && (
                <div className="glass-card p-3.5 rounded-xl border border-slate-800">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Final Assessment
                  </span>
                  <span className="text-sm font-bold text-emerald-300 mt-0.5 block">
                    {item.finalAssessment.category}
                  </span>
                </div>
              )}
            </div>
          )}

          {item.text && (
            <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-3">
              <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider block">
                Inspected Claim
              </span>
              <p className="text-base font-medium text-slate-100 leading-relaxed">"{item.text}"</p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-slate-400">Status:</span>
                  <span className="text-xs uppercase font-bold text-blue-300 bg-blue-950/90 px-2.5 py-1 rounded-md border border-blue-700/60">
                    {item.user_status || item.status}
                  </span>
                </div>
                {confidencePct !== null && (
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-slate-400">Confidence:</span>
                    <span className="text-xs font-mono font-bold text-sky-300 bg-navy-950 px-2.5 py-1 rounded-md border border-slate-800">
                      {confidencePct}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Supporting Evidence */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Database className="w-4 h-4 text-blue-400" />
            <span>Retrieved Evidence & Verification Explanation</span>
          </h4>

          <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-3 text-sm text-slate-300">
            <p className="leading-relaxed text-slate-200">
              {item.evidence ||
                item.explanation ||
                item.finalAssessment?.summary ||
                'The NLI inference model evaluated premise entailment against retrieved reference evidence.'}
            </p>
            {(item.sourceName || item.source_name) && (
              <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 text-xs">
                <span className="text-slate-400">
                  Source: <strong className="text-blue-400">{item.sourceName || item.source_name}</strong>
                </span>
                {(item.sourceUrl || item.source_url) && (
                  <a
                    href={item.sourceUrl || item.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/25 font-semibold transition-colors"
                  >
                    <span>Visit Reference URL</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 flex justify-end border-t border-slate-800/80">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-semibold transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
