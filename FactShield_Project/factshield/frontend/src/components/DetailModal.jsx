import React from 'react';
import { X, CheckCircle2, XCircle, AlertTriangle, ExternalLink, ShieldCheck, Cpu, Database } from 'lucide-react';
import CircularGauge from './CircularGauge';

export default function DetailModal({ item, onClose }) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="glass-panel w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-navy-900 shadow-2xl p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Factual Verification Analysis Details</h3>
              <p className="text-xs text-slate-400">Claim Audit & RAG NLI Evidence Breakdown</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Claim or Query overview */}
        <div className="space-y-4">
          {item.question && (
            <div className="glass-card p-4 rounded-xl border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">User Query</span>
              <p className="text-base font-semibold text-slate-100 mt-1">{item.question}</p>
            </div>
          )}

          {item.generatedResponse && (
            <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Generated LLM Output</span>
              <p className="text-sm text-slate-200 leading-relaxed bg-slate-950/60 p-3 rounded-lg border border-slate-900">
                {item.generatedResponse}
              </p>
            </div>
          )}

          {item.text && (
            <div className="glass-card p-4 rounded-xl border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Inspected Claim</span>
              <p className="text-base font-medium text-slate-100 mt-1">"{item.text}"</p>
              <div className="mt-2 flex items-center space-x-3">
                <span className="text-xs font-semibold text-slate-400">Status:</span>
                <span className="text-xs uppercase font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded border border-emerald-800">
                  {item.status}
                </span>
                <span className="text-xs font-semibold text-slate-400">Confidence:</span>
                <span className="text-xs font-mono font-bold text-blue-400">
                  {Math.round((item.confidence <= 1 ? item.confidence * 100 : item.confidence))}%
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Supporting Evidence */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
            <Database className="w-4 h-4 text-blue-400" />
            <span>Retrieved Evidence & Verification Explanation</span>
          </h4>

          <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-3 text-sm text-slate-300">
            <p className="leading-relaxed text-slate-200">
              {item.evidence || "The NLI inference model computed premise entailment against trusted indexed vector knowledge sources."}
            </p>
            {item.sourceName && (
              <div className="pt-2 flex items-center justify-between border-t border-slate-800 text-xs">
                <span className="text-slate-400">Source: <strong className="text-blue-400">{item.sourceName}</strong></span>
                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline inline-flex items-center space-x-1"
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
        <div className="pt-2 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-sm font-medium transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
