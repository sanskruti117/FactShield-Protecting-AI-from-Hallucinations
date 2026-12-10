import React from 'react';
import { Shield, BookOpen, Cpu, ShieldCheck, Server } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-navy-950/90 border-t border-slate-800/80 text-slate-400 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-glow-sm">
                <Shield className="w-4 h-4 text-white stroke-[2.5]" />
              </div>
              <span className="font-display font-extrabold text-base tracking-tight text-white">
                FACT<span className="text-blue-400">SHIELD</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automated AI response verification engine powered by Hybrid BM25 + FAISS RAG retrieval, sentence embeddings, and RoBERTa Natural Language Inference.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3.5">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/" className="hover:text-blue-400 transition-colors">Platform Overview</Link></li>
              <li><Link to="/verify" className="hover:text-blue-400 transition-colors">Verify AI Response</Link></li>
              <li><Link to="/history" className="hover:text-blue-400 transition-colors">Verification History</Link></li>
              <li><Link to="/analytics" className="hover:text-blue-400 transition-colors">Analytics & Metrics</Link></li>
              <li><Link to="/about" className="hover:text-blue-400 transition-colors">Architecture & Docs</Link></li>
            </ul>
          </div>

          {/* Key Technologies */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3.5">Core Stack</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center space-x-2"><Cpu className="w-3.5 h-3.5 text-blue-400" /><span>Google Gemini LLM</span></li>
              <li className="flex items-center space-x-2"><BookOpen className="w-3.5 h-3.5 text-sky-400" /><span>FAISS + BM25 Hybrid RAG</span></li>
              <li className="flex items-center space-x-2"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /><span>RoBERTa-MNLI Entailment</span></li>
              <li className="flex items-center space-x-2"><Server className="w-3.5 h-3.5 text-indigo-400" /><span>FastAPI Async Services</span></li>
            </ul>
          </div>

          {/* Project Summary */}
          <div>
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3.5">Project Scope</h4>
            <div className="glass-card p-3.5 rounded-xl space-y-2 border border-slate-800">
              <span className="inline-block px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-500/15 text-blue-300 border border-blue-500/30 rounded-full">
                AI Trust & Audit Capstone
              </span>
              <p className="text-xs text-slate-400 leading-relaxed">
                Explainable claim-level hallucination detection & answer quality verification system.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} FactShield. Built for AI Trust, Grounding & Verification.</p>
          <div className="flex items-center space-x-5">
            <span>RAG Grounded</span>
            <span className="text-slate-700">•</span>
            <span>NLI Audited</span>
            <span className="text-slate-700">•</span>
            <span>Explainable XAI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
