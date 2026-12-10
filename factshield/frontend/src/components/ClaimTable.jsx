import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertOctagon,
  HelpCircle,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
} from 'lucide-react';

export default function ClaimTable({ claims = [], onViewEvidence }) {
  const [expandedTechId, setExpandedTechId] = useState(null);

  const getStatusBadge = (claim) => {
    const st = (claim.status || '').toLowerCase();
    if (st === 'supported' || st === 'verified') {
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Supported</span>
        </span>
      );
    }
    if (st === 'contradicted' || st === 'hallucinated') {
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-300 border border-red-500/30">
          <AlertOctagon className="w-3.5 h-3.5 text-red-400" />
          <span>Contradicted</span>
        </span>
      );
    }
    if (st === 'unsupported') {
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-orange-500/15 text-orange-300 border border-orange-500/30">
          <AlertCircle className="w-3.5 h-3.5 text-orange-400" />
          <span>Unsupported</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
        <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
        <span>Uncertain</span>
      </span>
    );
  };

  const getTrustScoreBadge = (conf, pct, levelDisplay) => {
    const score = pct ?? Math.round((conf <= 1 ? conf * 100 : conf) || 0);
    let barColor = 'bg-emerald-500';
    let label = 'High Trust';
    if (score < 60) {
      barColor = 'bg-red-500';
      label = 'Low Trust';
    } else if (score < 80) {
      barColor = 'bg-amber-500';
      label = 'Moderate Trust';
    }

    return (
      <div className="space-y-1.5 min-w-[110px]">
        <div className="flex items-center space-x-2">
          <div className="w-16 bg-navy-950 rounded-full h-2 overflow-hidden border border-slate-800">
            <div
              className={`h-full ${barColor} rounded-full transition-all duration-500`}
              style={{ width: `${score}%` }}
            />
          </div>
          <span className="text-xs font-mono font-bold text-slate-100">{score}%</span>
        </div>
        <span className="text-[11px] font-medium text-slate-400 block">
          {levelDisplay || label}
        </span>
      </div>
    );
  };

  if (!claims || claims.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm bg-navy-900/50 rounded-xl border border-slate-800">
        No individual factual statements extracted from this response.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-navy-950/40">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-800 bg-navy-900/90 text-slate-400 text-[11px] uppercase font-bold tracking-wider">
            <th className="py-3.5 px-4 w-10">#</th>
            <th className="py-3.5 px-4">Extracted Claim</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4">Trust Score</th>
            <th className="py-3.5 px-4">Verification Explanation</th>
            <th className="py-3.5 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70 text-sm text-slate-200">
          {claims.map((claim, idx) => {
            const claimId = claim.id || claim.claim_id || idx;
            const isTechExpanded = expandedTechId === claimId;
            const sourceUrl = claim.source_url || claim.sourceUrl;
            const sourceName =
              claim.source_name || claim.source || claim.sourceName || 'Wikipedia Reference';
            const semPct = Math.round((claim.similarity_score ?? claim.confidence ?? 0.85) * 100);
            const bm25Pct = Math.round((claim.bm25_score ?? 0) * 100);
            const hybridPct = Math.round(
              (claim.hybrid_score ?? claim.similarity_score ?? 0) * 100
            );

            return (
              <React.Fragment key={claimId}>
                <tr className="hover:bg-navy-800/45 transition-colors group align-top">
                  <td className="py-4 px-4 font-mono text-xs font-bold text-slate-500">
                    {String(idx + 1).padStart(2, '0')}
                  </td>

                  <td className="py-4 px-4 font-medium max-w-xs sm:max-w-sm">
                    <p className="text-slate-100 font-semibold leading-relaxed">{claim.text}</p>
                  </td>

                  <td className="py-4 px-4 whitespace-nowrap">{getStatusBadge(claim)}</td>

                  <td className="py-4 px-4 whitespace-nowrap">
                    {getTrustScoreBadge(
                      claim.confidence,
                      claim.confidence_percentage,
                      claim.trust_score_display?.split('—')[1]
                    )}
                  </td>

                  <td className="py-4 px-4 max-w-sm text-xs text-slate-300">
                    <p className="leading-relaxed text-slate-300">
                      {claim.explanation || 'Reference information evaluated against this claim.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setExpandedTechId(isTechExpanded ? null : claimId)}
                      className="mt-2 inline-flex items-center space-x-1 text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <span>{isTechExpanded ? 'Hide Pipeline Diagnostics' : 'Show Pipeline Diagnostics'}</span>
                      {isTechExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </td>

                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end space-x-2">
                      {onViewEvidence && (
                        <button
                          type="button"
                          onClick={() => onViewEvidence(claim)}
                          className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-200 bg-navy-800 hover:bg-navy-700 border border-slate-700 transition-colors"
                          title="Inspect Claim Details"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-400" />
                          <span>Inspect</span>
                        </button>
                      )}
                      {sourceUrl ? (
                        <a
                          href={sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 transition-all"
                        >
                          <span>Source</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-500 px-2">No Link</span>
                      )}
                    </div>
                  </td>
                </tr>

                {/* Technical Details Collapsible Drawer */}
                {isTechExpanded && (
                  <tr className="bg-navy-950/90">
                    <td colSpan={6} className="p-4 border-b border-slate-800">
                      <div className="rounded-xl bg-navy-900/90 p-4 border border-blue-500/25 space-y-3 text-xs text-slate-300">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center space-x-2 text-blue-400 font-bold uppercase tracking-wider text-[11px]">
                            <Cpu className="w-4 h-4" />
                            <span>Hybrid RAG & NLI Pipeline Diagnostics</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400">
                            Claim ID: {claimId}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <div className="bg-navy-950/80 p-3 rounded-lg border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">
                              NLI Label
                            </span>
                            <span className="font-mono font-bold text-slate-100 text-sm">
                              {claim.nli_label || 'ENTAILMENT'}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                              NLI Conf: {claim.nli_confidence ?? claim.confidence}
                            </span>
                          </div>
                          <div className="bg-navy-950/80 p-3 rounded-lg border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">
                              Dense Semantic
                            </span>
                            <span className="font-mono font-bold text-emerald-400 text-sm">
                              {semPct}%
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                              Sentence-BERT / FAISS
                            </span>
                          </div>
                          <div className="bg-navy-950/80 p-3 rounded-lg border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">
                              BM25 Lexical
                            </span>
                            <span className="font-mono font-bold text-sky-400 text-sm">
                              {bm25Pct}%
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                              Hybrid Score: {hybridPct}%
                            </span>
                          </div>
                          <div className="bg-navy-950/80 p-3 rounded-lg border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase font-bold block">
                              Reference Source
                            </span>
                            <span className="font-mono font-bold text-blue-300 text-sm line-clamp-1">
                              {sourceName}
                            </span>
                            <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                              Dynamic Hybrid RAG
                            </span>
                          </div>
                        </div>

                        {claim.evidence && (
                          <div className="bg-navy-950/70 p-3 rounded-lg border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                              Retrieved Evidence Passage
                            </span>
                            "{claim.evidence}"
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
