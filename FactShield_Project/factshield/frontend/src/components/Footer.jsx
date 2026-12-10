import React from 'react';
import { Shield, Github, BookOpen, Cpu, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-navy-950 border-t border-slate-800/80 text-slate-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-white font-mono">FACTSHIELD</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Protecting AI response accuracy using trusted RAG retrieval, sentence embeddings, and Natural Language Inference (NLI).
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-blue-400 transition-colors">Home Landing</Link></li>
              <li><Link to="/verify" className="hover:text-blue-400 transition-colors">Verify AI Response</Link></li>
              <li><Link to="/history" className="hover:text-blue-400 transition-colors">Verification History</Link></li>
              <li><Link to="/analytics" className="hover:text-blue-400 transition-colors">Analytics & Metrics</Link></li>
              <li><Link to="/about" className="hover:text-blue-400 transition-colors">About & Workflow</Link></li>
            </ul>
          </div>

          {/* Key Technologies */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Core Technology</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center space-x-2"><Cpu className="w-4 h-4 text-purple-400" /><span>Google Gemini LLM</span></li>
              <li className="flex items-center space-x-2"><BookOpen className="w-4 h-4 text-blue-400" /><span>FAISS RAG Indexing</span></li>
              <li className="flex items-center space-x-2"><ShieldCheck className="w-4 h-4 text-emerald-400" /><span>RoBERTa-MNLI NLI</span></li>
              <li className="flex items-center space-x-2"><Github className="w-4 h-4 text-slate-300" /><span>FastAPI REST APIs</span></li>
            </ul>
          </div>

          {/* Academic & Final Year Project */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 uppercase tracking-wider mb-4">Project Info</h4>
            <div className="glass-card p-4 rounded-xl space-y-2 border border-slate-800">
              <span className="inline-block px-2.5 py-1 text-[11px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-full">
                Final Year Engineering Capstone
              </span>
              <p className="text-xs text-slate-400 leading-normal">
                AI Hallucination Verification Engine & Response Audit Platform.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} FactShield Project. Built for AI Trust & Accuracy.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <span className="hover:text-slate-400 transition-colors">Privacy Policy</span>
            <span className="hover:text-slate-400 transition-colors">Terms of Service</span>
            <span className="hover:text-slate-400 transition-colors">Documentation</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
