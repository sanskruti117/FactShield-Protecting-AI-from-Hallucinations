import React from 'react';
import {
  Shield,
  Brain,
  Cpu,
  AlertTriangle,
  Users,
  BookOpen,
  Layers,
  Database,
  Server,
  Monitor,
} from 'lucide-react';

export default function About() {
  const teamMembers = [
    {
      name: 'Gayatri Gore',
      role: 'Lead AI Engineer & NLP Researcher',
      spec: 'RAG Pipeline & NLI Model Integration',
    },
    {
      name: 'Co-Researcher A',
      role: 'Full Stack Engineer',
      spec: 'FastAPI Backend & React Dashboard Architecture',
    },
    {
      name: 'Co-Researcher B',
      role: 'Data Systems Specialist',
      spec: 'FAISS Vector Indexing & MongoDB Schema Design',
    },
  ];

  const workflowSteps = [
    'LLM Response Generation',
    'Atomic Claim Extraction',
    'Sentence Embeddings',
    'RAG Vector Retrieval',
    'FAISS Similarity Search',
    'Semantic Similarity',
    'NLI Fact Verification',
    'Hallucination Detection',
    'Confidence Score',
    'Verified Response',
  ];

  return (
    <div className="space-y-10 py-7 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center space-y-4 border-b border-slate-800/80 pb-8">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold uppercase tracking-wider">
          <Shield className="w-4 h-4 text-blue-400" />
          <span>Research & Engineering Specification</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          About FactShield
        </h1>
        <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          An automated factual response verification platform engineering trustworthy AI outputs
          using RAG vector knowledge and Natural Language Inference.
        </p>
      </div>

      {/* SECTION 1 & 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="glass-panel p-7 rounded-3xl border border-slate-800 space-y-3.5">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Shield className="w-5 h-5" />
            </div>
            <span>1. What is FactShield?</span>
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            FactShield is a verification system designed to audit Large Language Model (LLM)
            outputs. When a user asks a question, an LLM generates a candidate response. FactShield
            automatically extracts individual testable claims, computes dense vector embeddings,
            performs cosine similarity searches over trusted reference databases using FAISS, and
            runs Natural Language Inference (NLI) premise checking to classify claims as{' '}
            <strong className="text-emerald-300">Supported</strong>,{' '}
            <strong className="text-red-300">Contradicted</strong>, or{' '}
            <strong className="text-amber-300">Uncertain</strong>.
          </p>
        </section>

        <section className="glass-panel p-7 rounded-3xl border border-slate-800 space-y-3.5">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <span>2. Why AI Hallucinations Are a Problem</span>
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Modern generative LLMs are probabilistic text predictors. While they produce
            grammatically flawless prose, they frequently produce "hallucinations"—confidently
            stating false facts, non-existent patents, fabricated citations, or inaccurate
            historical timeline events. In critical domains like medical research, law, aviation,
            and software engineering, unverified hallucinations pose high operational risks.
          </p>
        </section>
      </div>

      {/* SECTION 3: How FactShield Works */}
      <section className="glass-panel p-7 rounded-3xl border border-slate-800 space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-sky-400">
            <Brain className="w-5 h-5" />
          </div>
          <span>3. How FactShield Works</span>
        </h2>

        <div className="bg-navy-950/75 p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4">
          <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider block">
            Full End-to-End Verification Pipeline Flow
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {workflowSteps.map((step, idx) => (
              <div
                key={step}
                className="glass-card p-3.5 rounded-xl border border-slate-800/90 text-center space-y-1.5"
              >
                <span className="text-[10px] font-mono text-blue-400 font-bold uppercase">
                  Step {String(idx + 1).padStart(2, '0')}
                </span>
                <p className="text-xs font-semibold text-slate-200">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: Technologies Used */}
      <section className="glass-panel p-7 rounded-3xl border border-slate-800 space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Cpu className="w-5 h-5" />
          </div>
          <span>4. Technologies Used</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-navy-950/70 p-5 rounded-2xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-blue-400 text-sm flex items-center space-x-2">
              <Monitor className="w-4 h-4" />
              <span>Frontend Layer</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              React.js 18, Vite, Tailwind CSS, React Router v6, Lucide Icons, Recharts dashboard
              visualizations.
            </p>
          </div>

          <div className="bg-navy-950/70 p-5 rounded-2xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-sky-400 text-sm flex items-center space-x-2">
              <Server className="w-4 h-4" />
              <span>Backend Engine</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Python 3.12, FastAPI REST framework, Async Uvicorn web server, JWT Bearer Security.
            </p>
          </div>

          <div className="bg-navy-950/70 p-5 rounded-2xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-emerald-400 text-sm flex items-center space-x-2">
              <Layers className="w-4 h-4" />
              <span>AI / NLP Core</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Google Gemini LLM, Sentence Transformers (all-MiniLM-L6-v2), FAISS CPU Vector Index,
              RoBERTa-MNLI Entailment Model.
            </p>
          </div>

          <div className="bg-navy-950/70 p-5 rounded-2xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-indigo-400 text-sm flex items-center space-x-2">
              <Database className="w-4 h-4" />
              <span>Database & Persistence</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              MongoDB with Motor async driver and fallback in-memory cache for reliable offline
              evaluation.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 5 & 6 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="glass-panel p-7 rounded-3xl border border-slate-800 space-y-3.5">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <span>5. Research Objective</span>
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            The primary objective of FactShield is to research automated methods for reducing
            generative LLM hallucination rates without requiring retraining of huge foundation
            models. By implementing a lightweight post-generation verification layer powered by RAG
            and NLI entailment logic, FactShield provides explicit auditability and factual
            confidence scoring.
          </p>
        </section>

        <section className="glass-panel p-7 rounded-3xl border border-slate-800 space-y-3.5">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <span>6. System Limitations</span>
          </h2>
          <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed bg-navy-950/70 p-4 rounded-xl border border-slate-800">
            <li>
              <strong className="text-slate-100">Text-Only Scope:</strong> Designed primarily for
              English-language textual propositions. Does not verify images, audio, or video
              streams.
            </li>
            <li>
              <strong className="text-slate-100">Knowledge Base Dependency:</strong> Verification
              accuracy depends on the quality and freshness of indexed vector corpora (Wikipedia,
              NASA, patent databases).
            </li>
            <li>
              <strong className="text-slate-100">Probabilistic Nature:</strong> NLI models operate
              on statistical inference and cannot guarantee 100% absolute truth classification in
              disputed historical or scientific edge cases.
            </li>
          </ul>
        </section>
      </div>

      {/* SECTION 7: Project Team */}
      <section className="glass-panel p-7 rounded-3xl border border-slate-800 space-y-6">
        <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Users className="w-5 h-5" />
          </div>
          <span>7. Project Engineering Team</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teamMembers.map((member) => (
            <div
              key={member.name}
              className="glass-card glass-card-hover p-6 rounded-2xl border border-slate-800 text-center space-y-2.5"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-sky-500 mx-auto flex items-center justify-center font-bold text-white text-lg shadow-glow-sm">
                {member.name.charAt(0)}
              </div>
              <h3 className="font-bold text-slate-100 text-sm pt-1">{member.name}</h3>
              <p className="text-xs text-blue-400 font-semibold">{member.role}</p>
              <p className="text-[11px] text-slate-400 leading-relaxed">{member.spec}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
