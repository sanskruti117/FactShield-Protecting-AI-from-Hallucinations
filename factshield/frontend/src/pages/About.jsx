import React from 'react';
import { Shield, Brain, Database, Cpu, Search, CheckCircle2, AlertTriangle, Layers, Users, BookOpen, ExternalLink, Code } from 'lucide-react';

export default function About() {
  const teamMembers = [
    { name: 'Gayatri Gore', role: 'Lead AI Engineer & NLP Researcher', spec: 'RAG Pipeline & NLI Model Integration' },
    { name: 'Co-Researcher A', role: 'Full Stack Engineer', spec: 'FastAPI Backend & React Dashboard Architecture' },
    { name: 'Co-Researcher B', role: 'Data Systems Specialist', spec: 'FAISS Vector Indexing & MongoDB Schema Design' }
  ];

  const workflowSteps = [
    "LLM Response Generation",
    "Atomic Claim Extraction",
    "Sentence Embeddings",
    "RAG Vector Retrieval",
    "FAISS Similarity Search",
    "Semantic Similarity",
    "NLI Fact Verification",
    "Hallucination Detection",
    "Confidence Score",
    "Verified Response"
  ];

  return (
    <div className="space-y-16 py-6 max-w-5xl mx-auto px-4">
      {/* Header */}
      <div className="text-center space-y-4 border-b border-slate-800 pb-8">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full glass-card border border-blue-500/30 text-blue-300 text-xs font-semibold uppercase tracking-wider">
          <Shield className="w-4 h-4 text-brand-blue" />
          <span>Research & Engineering Specification</span>
        </div>

        <h1 className="text-4xl font-extrabold text-white">About FactShield</h1>
        <p className="text-slate-300 text-base max-w-2xl mx-auto leading-relaxed">
          An automated factual response verification platform engineering trustworthy AI outputs using RAG vector knowledge and Natural Language Inference.
        </p>
      </div>

      {/* SECTION 1: What is FactShield? */}
      <section className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
          <Shield className="w-6 h-6 text-blue-400" />
          <span>1. What is FactShield?</span>
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          FactShield is a verification system designed to audit Large Language Model (LLM) outputs. When a user asks a question, an LLM generates a candidate response. FactShield automatically extracts individual testable claims, computes dense vector embeddings, performs cosine similarity searches over trusted reference databases using FAISS, and runs Natural Language Inference (NLI) premise checking to classify claims as <strong>Supported</strong>, <strong>Contradicted</strong>, or <strong>Uncertain</strong>.
        </p>
      </section>

      {/* SECTION 2: Why AI Hallucinations Are a Problem */}
      <section className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
          <AlertTriangle className="w-6 h-6 text-amber-400" />
          <span>2. Why AI Hallucinations Are a Problem</span>
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          Modern generative LLMs are probabilistic text predictors. While they produce grammatically flawless prose, they frequently produce "hallucinations"—confidently stating false facts, non-existent patents, fabricated citations, or inaccurate historical timeline events. In critical domains like medical research, law, aviation, and software engineering, unverified hallucinations pose high operational risks.
        </p>
      </section>

      {/* SECTION 3: How FactShield Works */}
      <section className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
          <Brain className="w-6 h-6 text-purple-400" />
          <span>3. How FactShield Works</span>
        </h2>

        {/* Workflow Diagram */}
        <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 space-y-4">
          <span className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider">Full End-to-End Verification Pipeline Flow</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 pt-2">
            {workflowSteps.map((step, idx) => (
              <div key={idx} className="glass-card p-3 rounded-xl border border-slate-800 text-center space-y-1">
                <span className="text-[10px] font-mono text-slate-500 font-bold">Step {idx + 1}</span>
                <p className="text-xs font-semibold text-slate-200">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: Technologies Used */}
      <section className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
          <Cpu className="w-6 h-6 text-indigo-400" />
          <span>4. Technologies Used</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-blue-400 text-sm">Frontend Layer</h3>
            <p className="text-xs text-slate-300">React.js 18, Vite, Tailwind CSS, React Router v6, Lucide Icons, Recharts dashboard visualizations.</p>
          </div>
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-purple-400 text-sm">Backend Engine</h3>
            <p className="text-xs text-slate-300">Python 3.12, FastAPI REST framework, Async Uvicorn web server, JWT Bearer Security.</p>
          </div>
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-emerald-400 text-sm">AI / NLP Core</h3>
            <p className="text-xs text-slate-300">Google Gemini LLM, Sentence Transformers (all-MiniLM-L6-v2), FAISS CPU Vector Index, RoBERTa-MNLI Entailment Model.</p>
          </div>
          <div className="bg-slate-900/80 p-5 rounded-xl border border-slate-800 space-y-2">
            <h3 className="font-bold text-pink-400 text-sm">Database & Persistence</h3>
            <p className="text-xs text-slate-300">MongoDB with Motor async driver and fallback in-memory cache for reliable offline evaluation.</p>
          </div>
        </div>
      </section>

      {/* SECTION 5: Research Objective */}
      <section className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
          <BookOpen className="w-6 h-6 text-teal-400" />
          <span>5. Research Objective</span>
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          The primary objective of FactShield is to research automated methods for reducing generative LLM hallucination rates without requiring retraining of huge foundation models. By implementing a lightweight post-generation verification layer powered by RAG and NLI entailment logic, FactShield provides explicit auditability and factual confidence scoring.
        </p>
      </section>

      {/* SECTION 6: Limitations */}
      <section className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <span>6. System Limitations</span>
        </h2>
        <ul className="list-disc list-inside space-y-2 text-xs text-slate-300 leading-relaxed bg-slate-900/80 p-5 rounded-xl border border-slate-800">
          <li><strong>Text-Only Scope:</strong> Designed primarily for English-language textual propositions. Does not verify images, audio, or video streams.</li>
          <li><strong>Knowledge Base Dependency:</strong> Verification accuracy depends on the quality and freshness of indexed vector corpora (Wikipedia, NASA, patent databases).</li>
          <li><strong>Probabilistic Nature:</strong> NLI models operate on statistical inference and cannot guarantee 100% absolute truth classification in disputed historical or scientific edge cases.</li>
        </ul>
      </section>

      {/* SECTION 7: Project Team */}
      <section className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
          <Users className="w-6 h-6 text-pink-400" />
          <span>7. Project Engineering Team</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teamMembers.map((member, idx) => (
            <div key={idx} className="glass-card p-5 rounded-2xl border border-slate-800 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 mx-auto flex items-center justify-center font-bold text-white text-lg">
                {member.name.charAt(0)}
              </div>
              <h3 className="font-bold text-slate-100 text-sm">{member.name}</h3>
              <p className="text-xs text-blue-400 font-semibold">{member.role}</p>
              <p className="text-[11px] text-slate-400">{member.spec}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
