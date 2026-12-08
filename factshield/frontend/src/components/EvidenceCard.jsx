import React from 'react';
import { ExternalLink, CheckCircle2, AlertCircle, XCircle, HelpCircle } from 'lucide-react';

export default function EvidenceCard({ source, claimIndex }) {
  const relevanceScore = source.hybrid_score ?? source.relevanceScore ?? source.similarity_score ?? source.similarity ?? 0.85;
  const relevancePercent = Math.round((relevanceScore <= 1 ? relevanceScore * 100 : relevanceScore) || 0);
  const title = source.sourceName || source.source_name || source.source || source.title || "Wikipedia Reference Base";
  const url = source.sourceUrl || source.source_url;
  const snippet = source.evidence || source.snippet || source.text;
  const status = (source.status || '').toLowerCase();

  const isUnsupported = status === 'unsupported' || (snippet && snippet.includes('Insufficient reliable evidence'));
  const isContradicted = status === 'contradicted';

  return (
    <div className="glass-card p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-3 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-mono font-bold text-xs flex-shrink-0">
              #{claimIndex || 1}
            </div>
            <div>
              <h4 className="font-bold text-slate-100 text-sm line-clamp-1">{title}</h4>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border inline-block ${
                  isUnsupported
                    ? 'text-orange-300 bg-orange-950/80 border-orange-800/60'
                    : isContradicted
                    ? 'text-red-300 bg-red-950/80 border-red-800/60'
                    : 'text-emerald-300 bg-emerald-950/80 border-emerald-800/60'
                }`}>
                  Evidence for Claim #{claimIndex || 1}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded border ${
              isUnsupported
                ? 'text-orange-400 bg-orange-950/60 border-orange-800/60'
                : 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60'
            }`}>
              {relevancePercent}% Match
            </span>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800/80 line-clamp-4">
          "{snippet}"
        </p>
      </div>

      <div className="pt-2 flex items-center justify-between border-t border-slate-800/80 text-xs">
        <span className="text-slate-400 flex items-center space-x-1 text-[11px]">
          {isUnsupported ? (
            <>
              <AlertCircle className="w-3.5 h-3.5 text-orange-400" />
              <span>Insufficient Evidence</span>
            </>
          ) : isContradicted ? (
            <>
              <XCircle className="w-3.5 h-3.5 text-red-400" />
              <span>Contradicting Evidence</span>
            </>
          ) : status === 'uncertain' ? (
            <>
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Partial / Inconclusive</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Reference Evidence Retrieved</span>
            </>
          )}
        </span>

        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all"
          >
            <span>Source URL</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-slate-500 text-xs">No Direct Link</span>
        )}
      </div>
    </div>
  );
}
