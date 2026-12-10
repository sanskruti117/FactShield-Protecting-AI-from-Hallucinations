import React from 'react';
import { ExternalLink, CheckCircle2, AlertCircle, XCircle, HelpCircle, BookOpen } from 'lucide-react';

export default function EvidenceCard({ source, claimIndex }) {
  const relevanceScore =
    source.hybrid_score ?? source.relevanceScore ?? source.similarity_score ?? source.similarity ?? 0.85;
  const relevancePercent = Math.round(
    (relevanceScore <= 1 ? relevanceScore * 100 : relevanceScore) || 0
  );
  const title =
    source.sourceName || source.source_name || source.source || source.title || 'Wikipedia Reference Base';
  const url = source.sourceUrl || source.source_url;
  const snippet = source.evidence || source.snippet || source.text;
  const status = (source.status || '').toLowerCase();

  const isUnsupported =
    status === 'unsupported' || (snippet && snippet.includes('Insufficient reliable evidence'));
  const isContradicted = status === 'contradicted';
  const isUncertain = status === 'uncertain';

  const statusBadge = isUnsupported
    ? 'text-orange-300 bg-orange-500/15 border-orange-500/30'
    : isContradicted
    ? 'text-red-300 bg-red-500/15 border-red-500/30'
    : isUncertain
    ? 'text-amber-300 bg-amber-500/15 border-amber-500/30'
    : 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30';

  return (
    <div className="glass-card glass-card-hover p-5 rounded-2xl space-y-4 flex flex-col justify-between h-full">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300 font-mono font-bold text-xs flex-shrink-0">
              #{claimIndex || 1}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-slate-100 text-sm truncate flex items-center space-x-1.5">
                <span className="truncate">{title}</span>
              </h4>
              <span
                className={`mt-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border inline-block ${statusBadge}`}
              >
                Claim #{claimIndex || 1} Evidence
              </span>
            </div>
          </div>

          <span
            className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg border flex-shrink-0 ${
              isUnsupported
                ? 'text-orange-300 bg-orange-950/60 border-orange-800/60'
                : 'text-sky-300 bg-blue-950/60 border-blue-700/50'
            }`}
          >
            {relevancePercent}% Match
          </span>
        </div>

        <div className="bg-navy-950/75 p-3.5 rounded-xl border border-slate-800/90 space-y-1.5">
          <div className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <BookOpen className="w-3 h-3 text-blue-400" />
            <span>Retrieved Passage</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed line-clamp-4">"{snippet}"</p>
        </div>
      </div>

      <div className="pt-3 flex items-center justify-between border-t border-slate-800/80 text-xs">
        <span className="text-slate-400 flex items-center space-x-1.5 text-[11px] font-medium">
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
          ) : isUncertain ? (
            <>
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>Partial / Inconclusive</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Evidence Grounded</span>
            </>
          )}
        </span>

        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/25 transition-all"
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
