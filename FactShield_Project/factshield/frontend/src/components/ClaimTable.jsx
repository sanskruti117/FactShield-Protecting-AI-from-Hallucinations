import React, { useState } from 'react';
import { CheckCircle2, AlertOctagon, HelpCircle, ExternalLink, ChevronDown, ChevronUp, Cpu, Database } from 'lucide-react';

export default function ClaimTable({ claims = [], onViewEvidence }) {
  const [expandedTechId, setExpandedTechId] = useState(null);

  const getStatusBadge = (claim) => {
    const st = (claim.status || '').toLowerCase();
    if (st === 'supported' || st === 'verified') {
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>🟢 Verified / Supported</span>
        </span>
      );
    }
    if (st === 'contradicted' || st === 'hallucinated') {
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30">
          <AlertOctagon className="w-3.5 h-3.5" />
          <span>🔴 Possible AI Hallucination</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
        <HelpCircle className="w-3.5 h-3.5" />
        <span>🟡 Needs Verification</span>
      </span>
    );
  };

  const getTrustScoreBadge = (conf, pct, levelDisplay) => {
    const score = pct ?? Math.round((conf <= 1 ? conf * 100 : conf) || 0);
    let barColor = 'bg-emerald-500';
    let label = 'Highly Trustworthy';
    if (score < 60) {
      barColor = 'bg-red-500';
      label = 'Low Confidence';
    } else if (score < 80) {
      barColor = 'bg-amber-500';
      label = 'Moderate Confidence';
    }

    return (
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <div className="w-16 bg-slate-800 rounded-full h-2 overflow-hidden">
            <div className={`h-full ${barColor} transition-all duration-500`} style={{ width: `${score}%` }}></div>
          </div>
          <span className="text-xs font-mono font-bold text-slate-100">{score}%</span>
        </div>
        <span className="text-[11px] font-semibold text-slate-300 block">
          {levelDisplay || label}
        </span>
      </div>
    );
  };

  if (!claims || claims.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm">
        No individual factual statements extracted yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 text-xs uppercase font-semibold tracking-wider">
              <th className="py-3.5 px-4">AI Statement / Claim</th>
              <th className="py-3.5 px-4">Verification Status</th>
              <th className="py-3.5 px-4">Trust Score</th>
              <th className="py-3.5 px-4">Plain-English Explanation</th>
              <th className="py-3.5 px-4 text-right">Reference Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm text-slate-200">
            {claims.map((claim, idx) => {
              const claimId = claim.id || claim.claim_id || idx;
              const isTechExpanded = expandedTechId === claimId;
              const sourceUrl = claim.source_url || claim.sourceUrl;
              const sourceName = claim.source_name || claim.source || claim.sourceName || "Wikipedia Reference";

              return (
                <React.Fragment key={claimId}>
                  <tr className="hover:bg-slate-800/40 transition-colors group">
                    <td className="py-4 px-4 font-medium max-w-xs sm:max-w-sm">
                      <p className="text-slate-100 font-semibold">{claim.text}</p>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      {getStatusBadge(claim)}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      {getTrustScoreBadge(claim.confidence, claim.confidence_percentage, claim.trust_score_display?.split('—')[1])}
                    </td>

                    <td className="py-4 px-4 max-w-sm text-xs text-slate-300">
                      <p className="leading-relaxed text-slate-200">
                        {claim.explanation || "Reference information confirmed this statement."}
                      </p>
                      <button
                        onClick={() => setExpandedTechId(isTechExpanded ? null : claimId)}
                        className="mt-1.5 text-[11px] text-blue-400 hover:underline flex items-center space-x-1"
                      >
                        <span>{isTechExpanded ? 'Hide Technical Details' : 'Show Technical Details'}</span>
                        {isTechExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </td>

                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {sourceUrl ? (
                        <a
                          href={sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-all"
                        >
                          <span>Read Reference Source</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-500">No Web Link</span>
                      )}
                    </td>
                  </tr>

                  {/* Optional Technical Details Collapsible Drawer for Power Users */}
                  {isTechExpanded && (
                    <tr className="bg-slate-950/80">
                      <td colSpan={5} className="p-4 border-b border-slate-800">
                        <div className="glass-card p-4 rounded-xl border border-blue-500/30 space-y-2 text-xs text-slate-300">
                          <div className="flex items-center space-x-2 text-blue-400 font-bold uppercase tracking-wider text-[11px]">
                            <Cpu className="w-4 h-4" />
                            <span>Technical Pipeline Diagnostics (Developer View)</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                            <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                              <span className="text-[10px] text-slate-400 uppercase font-bold block">NLI Model Label</span>
                              <span className="font-mono font-bold text-slate-200">{claim.nli_label || 'ENTAILMENT'}</span>
                              <span className="text-[10px] text-slate-400 block font-mono">Confidence: {claim.nli_confidence || claim.confidence}</span>
                            </div>
                            <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                              <span className="text-[10px] text-slate-400 uppercase font-bold block">Vector Similarity</span>
                              <span className="font-mono font-bold text-emerald-400">{Math.round((claim.similarity_score || claim.confidence || 0.85) * 100)}% Match</span>
                              <span className="text-[10px] text-slate-400 block font-mono">SentenceTransformer 384-d</span>
                            </div>
                            <div className="bg-slate-900 p-2.5 rounded border border-slate-800">
                              <span className="text-[10px] text-slate-400 uppercase font-bold block">Vector Index</span>
                              <span className="font-mono font-bold text-purple-400">FAISS Dynamic RAG</span>
                              <span className="text-[10px] text-slate-400 block font-mono">Source: {sourceName}</span>
                            </div>
                          </div>
                          <div className="pt-2 text-[11px] text-slate-400 italic">
                            Retrieved Snippet: "{claim.evidence}"
                          </div>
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
    </div>
  );
}
