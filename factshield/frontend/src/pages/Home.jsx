import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Sparkles,
  Database,
  CheckCircle2,
  ArrowRight,
  Cpu,
  Search,
  Brain,
  AlertCircle,
  Layers,
  Target,
  ShieldCheck,
  FileSearch,
  GitBranch,
} from 'lucide-react';

export default function Home() {
  const workflowSteps = [
    {
      step: '01',
      title: 'Generate',
      subtitle: 'LLM Response Generation',
      desc: 'Prompt the language model or paste an existing AI-generated response for real-time auditing.',
      icon: Cpu,
      accent: 'from-blue-500 to-blue-600',
    },
    {
      step: '02',
      title: 'Extract Claims',
      subtitle: 'Atomic NLP Parsing',
      desc: 'Deconstruct prose into standalone, testable factual propositions using neural and rule-based NLP.',
      icon: Search,
      accent: 'from-sky-500 to-blue-600',
    },
    {
      step: '03',
      title: 'Retrieve Evidence',
      subtitle: 'Hybrid BM25 + FAISS RAG',
      desc: 'Perform dense vector similarity and lexical BM25 retrieval across trusted reference corpora.',
      icon: Database,
      accent: 'from-indigo-500 to-blue-600',
    },
    {
      step: '04',
      title: 'Verify Claims',
      subtitle: 'RoBERTa NLI Inferencing',
      desc: 'Evaluate premise entailment versus contradiction to surface hallucinations with precision.',
      icon: Shield,
      accent: 'from-emerald-500 to-teal-600',
    },
    {
      step: '05',
      title: 'Trust Score',
      subtitle: 'Explainable AI Synthesis',
      desc: 'Combine relevance, completeness, and claim entailment into an auditable confidence score.',
      icon: CheckCircle2,
      accent: 'from-amber-500 to-orange-500',
    },
  ];

  const technologies = [
    {
      name: 'LLM Engine',
      desc: 'Google Gemini & Multi-LLM response generation interface',
      tag: 'Generation',
      icon: Cpu,
    },
    {
      name: 'NLP Extraction',
      desc: 'Atomic factual proposition parsing from candidate text',
      tag: 'Parsing',
      icon: FileSearch,
    },
    {
      name: 'Hybrid RAG',
      desc: 'Combined BM25 lexical + FAISS dense vector retrieval',
      tag: 'Retrieval',
      icon: Database,
    },
    {
      name: 'Semantic Vectors',
      desc: 'SentenceTransformers (all-MiniLM-L6-v2) embeddings',
      tag: 'Embeddings',
      icon: GitBranch,
    },
    {
      name: 'NLI Verification',
      desc: 'RoBERTa-MNLI entailment and contradiction classifier',
      tag: 'Inference',
      icon: ShieldCheck,
    },
    {
      name: 'Quality Checks',
      desc: 'Answer Relevance & Completeness validation layer',
      tag: 'Evaluation',
      icon: Target,
    },
    {
      name: 'Explainable AI',
      desc: 'Claim-level citations, diagnostics, and trust gauges',
      tag: 'XAI',
      icon: Layers,
    },
    {
      name: 'FastAPI Backend',
      desc: 'High-performance async REST endpoints & audit logging',
      tag: 'API',
      icon: Sparkles,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-20">
      {/* HERO SECTION */}
      <section className="relative pt-4 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Hero Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>AI Hallucination Verification Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
              FactShield: Protecting AI from{' '}
              <span className="gradient-text">Hallucinations</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Audit LLM-generated responses against trusted evidence using Hybrid BM25 + FAISS
              Retrieval-Augmented Generation, semantic embeddings, and RoBERTa Natural Language
              Inference.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                to="/verify"
                className="px-7 py-3.5 bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-glow-blue flex items-center justify-center space-x-2.5 transition-all transform hover:-translate-y-0.5 text-sm"
              >
                <Shield className="w-4 h-4" />
                <span>Verify an AI Response</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/about"
                className="px-7 py-3.5 glass-card glass-card-hover text-slate-200 font-semibold rounded-xl border border-slate-700/80 flex items-center justify-center space-x-2 text-sm"
              >
                <Brain className="w-4 h-4 text-blue-400" />
                <span>Explore Architecture</span>
              </Link>
            </div>

            {/* Quick Capability Highlights */}
            <div className="grid grid-cols-3 gap-3 pt-4 max-w-xl">
              <div className="rounded-xl bg-navy-900/80 border border-slate-800/90 px-3.5 py-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 block">
                  Step 1
                </span>
                <span className="text-xs font-semibold text-slate-200">Relevance & Coverage</span>
              </div>
              <div className="rounded-xl bg-navy-900/80 border border-slate-800/90 px-3.5 py-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block">
                  Step 2
                </span>
                <span className="text-xs font-semibold text-slate-200">Hybrid RAG Search</span>
              </div>
              <div className="rounded-xl bg-navy-900/80 border border-slate-800/90 px-3.5 py-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                  Step 3
                </span>
                <span className="text-xs font-semibold text-slate-200">NLI Verdict Audit</span>
              </div>
            </div>
          </div>

          {/* Right Column: Verification Pipeline Blueprint Card */}
          <div className="lg:col-span-5">
            <div className="glass-panel rounded-3xl p-6 border border-blue-500/25 shadow-glow-sm space-y-5 relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Verification Pipeline</h3>
                    <p className="text-[11px] text-slate-400">Real-Time Post-Generation Audit</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  Live Engine
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    label: '1. Answer Quality Gate',
                    detail: 'Relevance & Completeness scoring',
                    badge: 'Intent Check',
                    badgeColor: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
                  },
                  {
                    label: '2. Atomic Claim Parsing',
                    detail: 'Splits LLM output into verifiable facts',
                    badge: 'NLP Parser',
                    badgeColor: 'text-blue-300 bg-blue-500/15 border-blue-500/30',
                  },
                  {
                    label: '3. Hybrid Knowledge RAG',
                    detail: 'BM25 + Sentence-BERT / FAISS retrieval',
                    badge: 'Evidence',
                    badgeColor: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
                  },
                  {
                    label: '4. RoBERTa-MNLI Classifier',
                    detail: 'Supported / Contradicted / Uncertain',
                    badge: 'Entailment',
                    badgeColor: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
                  },
                ].map((stage) => (
                  <div
                    key={stage.label}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-navy-950/70 border border-slate-800/90"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-100">{stage.label}</p>
                      <p className="text-[11px] text-slate-400 truncate">{stage.detail}</p>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md border flex-shrink-0 ${stage.badgeColor}`}
                    >
                      {stage.badge}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
                <span>Supports direct Q&A or pasted LLM outputs</span>
                <Link
                  to="/verify"
                  className="text-blue-400 hover:text-blue-300 font-semibold inline-flex items-center space-x-1"
                >
                  <span>Try Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* PROBLEM EXPLANATION BANNER */}
        <div className="mt-10">
          <div className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-800/90 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-100 text-sm sm:text-base">
                The AI Hallucination Challenge
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Large Language Models can generate fluent, confident, yet factually incorrect
                statements. FactShield adds an automated verification layer that separates answer
                relevance, answer completeness, and factual claim grounding in real time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW FACTSHIELD WORKS - 5 STEPS */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
              End-to-End Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              How FactShield Works
            </h2>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm max-w-md">
            A 5-stage automated research pipeline converting raw AI text into audited,
            evidence-backed claims.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {workflowSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.step}
                className="glass-card glass-card-hover p-5 rounded-2xl space-y-4 flex flex-col justify-between group"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-500 bg-navy-950/80 px-2.5 py-1 rounded-md border border-slate-800">
                      {step.step}
                    </span>
                    <div
                      className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.accent} flex items-center justify-center text-white shadow-md`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-100 text-base">{step.title}</h3>
                    <p className="text-[11px] font-semibold text-blue-400 mt-0.5 uppercase tracking-wide">
                      {step.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                </div>

                <div className="pt-3 border-t border-slate-800/70 flex items-center justify-between text-[11px] font-mono text-slate-500 group-hover:text-blue-400 transition-colors">
                  <span>Stage {idx + 1}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TECH STACK HIGHLIGHTS */}
      <section>
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-2.5">
                <Layers className="w-6 h-6 text-blue-400" />
                <span>Underlying Verification Stack</span>
              </h2>
              <p className="text-slate-400 text-xs sm:text-sm mt-1">
                Built with modern NLP retrieval, dense embeddings, and entailment frameworks
              </p>
            </div>
            <Link
              to="/about"
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 inline-flex items-center space-x-1.5 bg-blue-500/10 px-3.5 py-2 rounded-xl border border-blue-500/25 self-start sm:self-auto"
            >
              <span>Explore Architecture Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {technologies.map((tech) => {
              const Icon = tech.icon;
              return (
                <div
                  key={tech.name}
                  className="bg-navy-950/65 hover:bg-navy-900/90 p-4 rounded-xl border border-slate-800/80 hover:border-blue-500/30 transition-all space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Icon className="w-4 h-4 text-blue-400" />
                      <span className="font-bold text-slate-100 text-sm">{tech.name}</span>
                    </div>
                    <span className="text-[10px] font-mono font-semibold text-sky-300 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800/60">
                      {tech.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{tech.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section>
        <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-blue-500/30 bg-gradient-to-br from-navy-900 via-navy-900 to-blue-950/40 text-center space-y-5 shadow-glow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/35 flex items-center justify-center text-blue-400 mx-auto">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Ready to Audit Your AI Responses?
          </h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto leading-relaxed">
            Test the live verification studio with custom prompts, pasted AI outputs, or pre-loaded
            examination scenarios.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/verify"
              className="inline-flex items-center space-x-2 px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-glow-blue transition-all text-sm"
            >
              <span>Launch Verification Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/analytics"
              className="inline-flex items-center space-x-2 px-6 py-3.5 bg-navy-800/80 hover:bg-navy-800 text-slate-200 font-semibold rounded-xl border border-slate-700 transition-all text-sm"
            >
              <span>View Analytics Dashboard</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
