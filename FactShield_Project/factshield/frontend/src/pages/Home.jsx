import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Sparkles, Database, CheckCircle2, ArrowRight, Cpu, Search, Brain, BarChart3, AlertCircle, Layers } from 'lucide-react';

export default function Home() {
  const workflowSteps = [
    {
      step: '01',
      title: 'Generate',
      subtitle: 'LLM Response Generation',
      desc: 'Prompt the language model or input an existing AI response to analyze.',
      icon: Cpu,
      color: 'from-blue-500 to-indigo-500'
    },
    {
      step: '02',
      title: 'Extract Claims',
      subtitle: 'Atomic NLP Claim Extraction',
      desc: 'Deconstruct response into testable factual claims using rule-based & neural parsing.',
      icon: Search,
      color: 'from-indigo-500 to-purple-500'
    },
    {
      step: '03',
      title: 'Retrieve Evidence',
      subtitle: 'FAISS Vector Knowledge RAG',
      desc: 'Perform semantic vector similarity search across pre-indexed trusted reference corpora.',
      icon: Database,
      color: 'from-purple-500 to-pink-500'
    },
    {
      step: '04',
      title: 'Verify Claims',
      subtitle: 'RoBERTa NLI Inferencing',
      desc: 'Evaluate premise entailment vs contradiction to detect hallucinations accurately.',
      icon: Shield,
      color: 'from-emerald-500 to-teal-500'
    },
    {
      step: '05',
      title: 'Generate Confidence Score',
      subtitle: 'Explainable AI Synthesis',
      desc: 'Synthesize verified claims into an overall response accuracy score & audit trail.',
      icon: CheckCircle2,
      color: 'from-amber-500 to-orange-500'
    }
  ];

  const technologies = [
    { name: 'LLM Engine', desc: 'Google Gemini 2.5/3.6 & Multi-LLM API', tag: 'Generation' },
    { name: 'NLP Extraction', desc: 'Atomic Factual Proposition Parsing', tag: 'Parsing' },
    { name: 'RAG Architecture', desc: 'Retrieval-Augmented Generation', tag: 'Retrieval' },
    { name: 'FAISS Vector Index', desc: 'Dense Vector Cosine Similarity Search', tag: 'Embedding' },
    { name: 'Semantic Similarity', desc: 'SentenceTransformers (all-MiniLM-L6-v2)', tag: 'Vectors' },
    { name: 'NLI Fact Verification', desc: 'RoBERTa-MNLI Entailment Classifier', tag: 'Verification' },
    { name: 'Explainable AI', desc: 'Visual Evidence Citations & Audit Scores', tag: 'XAI' }
  ];

  return (
    <div className="space-y-24 py-6">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-16">
        {/* Glow background effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl -z-10"></div>
        <div className="absolute top-1/3 left-1/3 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl -z-10"></div>

        <div className="max-w-5xl mx-auto text-center space-y-8 px-4">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full glass-card border border-blue-500/30 text-blue-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-brand-accent animate-pulse" />
            <span>AI Response Verification System</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
            FactShield: Protecting AI from <span className="gradient-text">Hallucinations</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Verify AI-generated information using trusted evidence sources, vector similarity search, and Natural Language Inference.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/verify"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 flex items-center justify-center space-x-3 transition-all transform hover:-translate-y-0.5"
            >
              <Shield className="w-5 h-5" />
              <span>Verify an AI Response</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/about"
              className="w-full sm:w-auto px-8 py-4 glass-card hover:bg-slate-800 text-slate-200 font-semibold rounded-xl border border-slate-700 flex items-center justify-center space-x-2 transition-all"
            >
              <Brain className="w-5 h-5 text-blue-400" />
              <span>Learn How It Works</span>
            </Link>
          </div>

          {/* PROBLEM EXPLANATION BANNER */}
          <div className="pt-10">
            <div className="glass-panel max-w-3xl mx-auto p-6 rounded-2xl border border-slate-800 text-left flex items-start space-x-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0 mt-1">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-100 text-base">The AI Hallucination Challenge</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Large Language Models can generate convincing but incorrect information. FactShield adds a verification layer to identify potentially hallucinated claims, cross-referencing response text against structured evidence in real time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW FACTSHIELD WORKS - 5 STEPS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">How FactShield Works</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            A 5-step automated research pipeline that converts raw AI outputs into audited, evidence-backed claims.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {workflowSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={idx} className="glass-card p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-4 flex flex-col justify-between relative group">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-500">{step.step}</span>
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white shadow-md`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-100 text-base">{step.title}</h3>
                    <p className="text-[11px] font-semibold text-blue-400 mt-0.5 uppercase tracking-wide">{step.subtitle}</p>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                </div>

                <div className="pt-2 border-t border-slate-800/60 text-[11px] font-mono text-slate-500 group-hover:text-blue-400 transition-colors">
                  Pipeline Step {idx + 1}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TECH STACK HIGHLIGHTS */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-slate-800 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
                <Layers className="w-6 h-6 text-purple-400" />
                <span>Underlying Verification Stack</span>
              </h2>
              <p className="text-slate-400 text-sm mt-1">Built with modern AI NLP state-of-the-art frameworks</p>
            </div>
            <Link
              to="/about"
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center space-x-1"
            >
              <span>Explore Architecture Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {technologies.map((tech, idx) => (
              <div key={idx} className="bg-slate-900/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-100 text-sm">{tech.name}</span>
                  <span className="text-[10px] font-mono font-semibold text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800/60">
                    {tech.tag}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="max-w-4xl mx-auto px-4 text-center">
        <div className="glass-panel p-10 rounded-3xl border border-blue-500/30 bg-gradient-to-b from-navy-900 to-navy-950 space-y-6">
          <Shield className="w-12 h-12 text-blue-400 mx-auto" />
          <h2 className="text-3xl font-extrabold text-white">Ready to Audit Your AI Responses?</h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto">
            Test the live verification engine with your custom questions or existing AI outputs.
          </p>
          <Link
            to="/verify"
            className="inline-flex items-center space-x-2 px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all"
          >
            <span>Start Verification Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
