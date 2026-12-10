import React, { useState } from 'react';
import { verifyApi, DEMO_VERIFICATION_EXAMPLES } from '../services/api';
import CircularGauge from '../components/CircularGauge';
import ClaimTable from '../components/ClaimTable';
import EvidenceCard from '../components/EvidenceCard';
import DetailModal from '../components/DetailModal';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  Shield,
  Sparkles,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  AlertCircle,
  Cpu,
  Info,
  HelpCircle,
  Target,
  ListChecks,
  ShieldAlert,
  ChevronRight,
  Layers,
} from 'lucide-react';

const ASSESSMENT_STYLES = {
  Supported: {
    border: 'border-emerald-500/40',
    bg: 'bg-gradient-to-r from-emerald-950/40 via-navy-900/90 to-navy-900/90',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    title: 'text-emerald-300',
    iconBg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
    Icon: CheckCircle2,
  },
  Contradicted: {
    border: 'border-red-500/40',
    bg: 'bg-gradient-to-r from-red-950/40 via-navy-900/90 to-navy-900/90',
    badge: 'bg-red-500/20 text-red-300 border-red-500/40',
    title: 'text-red-300',
    iconBg: 'bg-red-500/15 border-red-500/30 text-red-400',
    Icon: XCircle,
  },
  Unsupported: {
    border: 'border-orange-500/40',
    bg: 'bg-gradient-to-r from-orange-950/40 via-navy-900/90 to-navy-900/90',
    badge: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    title: 'text-orange-300',
    iconBg: 'bg-orange-500/15 border-orange-500/30 text-orange-400',
    Icon: AlertCircle,
  },
  Uncertain: {
    border: 'border-amber-500/40',
    bg: 'bg-gradient-to-r from-amber-950/40 via-navy-900/90 to-navy-900/90',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    title: 'text-amber-300',
    iconBg: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
    Icon: AlertTriangle,
  },
  Incomplete: {
    border: 'border-sky-500/40',
    bg: 'bg-gradient-to-r from-sky-950/40 via-navy-900/90 to-navy-900/90',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    title: 'text-sky-300',
    iconBg: 'bg-sky-500/15 border-sky-500/30 text-sky-400',
    Icon: ListChecks,
  },
  Irrelevant: {
    border: 'border-fuchsia-500/40',
    bg: 'bg-gradient-to-r from-fuchsia-950/40 via-navy-900/90 to-navy-900/90',
    badge: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
    title: 'text-fuchsia-300',
    iconBg: 'bg-fuchsia-500/15 border-fuchsia-500/30 text-fuchsia-400',
    Icon: ShieldAlert,
  },
};

function getRelevanceBadgeStyle(status) {
  if (status === 'Relevant') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  if (status === 'Partially Relevant') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  if (status === 'Irrelevant') return 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30';
  return 'bg-navy-800 text-slate-300 border-slate-700';
}

function getCompletenessBadgeStyle(status) {
  if (status === 'Complete') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  if (status === 'Partially Complete') return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  if (status === 'Incomplete') return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  return 'bg-navy-800 text-slate-300 border-slate-700';
}

export default function Verify() {
  const [activeTab, setActiveTab] = useState('question');
  const [activeDemo, setActiveDemo] = useState('telephone');
  const [questionInput, setQuestionInput] = useState('Who invented the telephone?');
  const [pastedQuestionInput, setPastedQuestionInput] = useState('Who is the founder of Microsoft?');
  const [responseInput, setResponseInput] = useState(
    'Mars is the fourth planet from the Sun and has two moons, Phobos and Deimos. Humans successfully landed astronaut crews on Mars during the Apollo 18 mission in 1974. NASA plans to launch further robotic rovers to study Martian geology.'
  );

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(DEMO_VERIFICATION_EXAMPLES.telephone);
  const [selectedClaimModal, setSelectedClaimModal] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleVerifyQuestion = async (e) => {
    e.preventDefault();
    if (!questionInput.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setActiveDemo(null);
    try {
      const data = await verifyApi.generateAndVerify(questionInput);
      setResult(data);
    } catch (err) {
      setErrorMsg('Verification failed. Displaying cached verification result.');
      setResult(DEMO_VERIFICATION_EXAMPLES.telephone);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPastedResponse = async (e) => {
    e.preventDefault();
    if (!responseInput.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setActiveDemo(null);
    try {
      const data = await verifyApi.verifyResponse({
        question: pastedQuestionInput.trim() || undefined,
        text: responseInput,
        mode: responseInput.includes('Mars') ? 'multi' : 'standard',
      });
      setResult(data);
    } catch (err) {
      setErrorMsg('Verification failed. Displaying fallback analysis.');
      setResult(DEMO_VERIFICATION_EXAMPLES.multiState);
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (type) => {
    setActiveDemo(type);
    setErrorMsg(null);
    if (type === 'telephone') {
      setActiveTab('question');
      setQuestionInput('Who invented the telephone?');
      setResult(DEMO_VERIFICATION_EXAMPLES.telephone);
    } else if (type === 'mars') {
      setActiveTab('response');
      setPastedQuestionInput(DEMO_VERIFICATION_EXAMPLES.multiState.question);
      setResponseInput(DEMO_VERIFICATION_EXAMPLES.multiState.generatedResponse);
      setResult(DEMO_VERIFICATION_EXAMPLES.multiState);
    } else if (type === 'microsoft') {
      setActiveTab('response');
      setPastedQuestionInput(DEMO_VERIFICATION_EXAMPLES.microsoftIrrelevant.question);
      setResponseInput(DEMO_VERIFICATION_EXAMPLES.microsoftIrrelevant.generatedResponse);
      setResult(DEMO_VERIFICATION_EXAMPLES.microsoftIrrelevant);
    }
  };

  const claims = result?.claims || [];
  const supportedCount = claims.filter((c) => (c.status || '').toLowerCase() === 'supported').length;
  const hallucinatedCount = claims.filter((c) => (c.status || '').toLowerCase() === 'contradicted').length;
  const unsupportedCount = claims.filter((c) => (c.status || '').toLowerCase() === 'unsupported').length;
  const uncertainCount = claims.filter((c) => (c.status || '').toLowerCase() === 'uncertain').length;

  const relevance = result?.relevance || { status: 'Not Evaluated', percentage: 100, reason: '' };
  const completeness = result?.completeness || {
    status: 'Not Evaluated',
    percentage: 100,
    missingInfo: [],
    reason: '',
  };
  const finalAssessment = result?.finalAssessment || {
    category: hallucinatedCount > 0 ? 'Contradicted' : 'Supported',
    hallucinationDetected: hallucinatedCount > 0,
    answerQualityStatus: `${relevance.status} & ${completeness.status}`,
    factualVerificationStatus: hallucinatedCount > 0 ? 'Contradicted' : 'Supported',
    summary: '',
  };

  const assessmentStyle = ASSESSMENT_STYLES[finalAssessment.category] || ASSESSMENT_STYLES.Supported;
  const AssessmentIcon = assessmentStyle.Icon;

  const pipelineNodes = [
    { label: 'User Query', style: 'bg-navy-800 text-slate-200 border-slate-700' },
    { label: 'LLM Response', style: 'bg-blue-950/90 text-blue-300 border-blue-700/60' },
    { label: 'Relevance Check', style: 'bg-fuchsia-950/80 text-fuchsia-300 border-fuchsia-700/60' },
    { label: 'Completeness Check', style: 'bg-sky-950/80 text-sky-300 border-sky-700/60' },
    { label: 'Claim Extraction', style: 'bg-indigo-950/80 text-indigo-300 border-indigo-700/60' },
    { label: 'Hybrid RAG (BM25 + FAISS)', style: 'bg-blue-950/80 text-sky-200 border-blue-600/60' },
    { label: 'RoBERTa NLI', style: 'bg-teal-950/80 text-teal-300 border-teal-700/60' },
    { label: 'Final Assessment', style: 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60 font-bold' },
  ];

  return (
    <div className="space-y-8 py-7 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header & Quick Demo Presets */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/35 flex items-center justify-center text-blue-400">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Verify AI Response
            </h1>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm">
            Evaluate answer relevance, completeness, hybrid RAG evidence alignment, and NLI hallucination detection.
          </p>
        </div>

        {/* Demo Example Shortcuts */}
        <div className="flex flex-wrap items-center gap-2 bg-navy-900/95 p-2 rounded-2xl border border-slate-800 shadow-sm">
          <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider px-2">
            Demo Presets:
          </span>
          <button
            type="button"
            onClick={() => loadExample('telephone')}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              activeDemo === 'telephone'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-navy-800/80 text-slate-300 hover:text-white border-slate-700/80'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Supported (Telephone)</span>
          </button>
          <button
            type="button"
            onClick={() => loadExample('mars')}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              activeDemo === 'mars'
                ? 'bg-red-500/20 text-red-300 border-red-500/40'
                : 'bg-navy-800/80 text-slate-300 hover:text-white border-slate-700/80'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-red-400" />
            <span>Multi-State (Mars)</span>
          </button>
          <button
            type="button"
            onClick={() => loadExample('microsoft')}
            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              activeDemo === 'microsoft'
                ? 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40'
                : 'bg-navy-800/80 text-slate-300 hover:text-white border-slate-700/80'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-fuchsia-400" />
            <span>Irrelevant (Microsoft)</span>
          </button>
        </div>
      </div>

      {/* Input Studio Card */}
      <div className="glass-panel p-5 sm:p-7 rounded-3xl border border-slate-800 space-y-6">
        {/* Segmented Mode Tabs */}
        <div className="inline-flex flex-col sm:flex-row p-1.5 rounded-2xl bg-navy-950/90 border border-slate-800 gap-1.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('question')}
            className={`flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all ${
              activeTab === 'question'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-glow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-navy-900'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Option 1: Enter Question (Generate & Verify)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('response')}
            className={`flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all ${
              activeTab === 'response'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-glow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-navy-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Option 2: Paste Existing AI Response</span>
          </button>
        </div>

        {/* Option 1 Form */}
        {activeTab === 'question' && (
          <form onSubmit={handleVerifyQuestion} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                User Question / Prompt
              </label>
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="e.g. Who is the founder of Microsoft?"
                className="w-full px-4 py-3.5 bg-navy-950/85 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-medium transition-all"
                required
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-400">
                Generates a candidate LLM answer and runs full RAG + NLI verification.
              </span>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-glow-sm flex items-center justify-center space-x-2 text-sm disabled:opacity-50 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate & Verify</span>
              </button>
            </div>
          </form>
        )}

        {/* Option 2 Form */}
        {activeTab === 'response' && (
          <form onSubmit={handleVerifyPastedResponse} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Original Question (Optional — enables Relevance & Completeness Check)
              </label>
              <input
                type="text"
                value={pastedQuestionInput}
                onChange={(e) => setPastedQuestionInput(e.target.value)}
                placeholder="e.g. Who is the founder of Microsoft? (leave blank for standalone claim verification)"
                className="w-full px-4 py-3 bg-navy-950/85 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-medium transition-all"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Pasted AI Response Text
                </label>
                <span className="text-[11px] font-mono text-slate-500">
                  {responseInput.length} chars
                </span>
              </div>
              <textarea
                value={responseInput}
                onChange={(e) => setResponseInput(e.target.value)}
                rows={4}
                placeholder="Paste LLM output text here..."
                className="w-full px-4 py-3 bg-navy-950/85 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm font-medium leading-relaxed transition-all"
                required
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-400">
                Audits existing AI text claim-by-claim against retrieved evidence.
              </span>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-glow-sm flex items-center justify-center space-x-2 text-sm disabled:opacity-50 transition-all"
              >
                <Shield className="w-4 h-4" />
                <span>Verify Response</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Verification Pipeline Strip */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800/80 space-y-2.5">
        <div className="flex items-center justify-center space-x-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          <Layers className="w-3.5 h-3.5 text-blue-400" />
          <span>FactShield Verification Pipeline</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-mono pt-0.5">
          {pipelineNodes.map((node, i) => (
            <React.Fragment key={node.label}>
              <span className={`px-2.5 py-1 rounded-lg border ${node.style}`}>{node.label}</span>
              {i < pipelineNodes.length - 1 && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 hidden sm:inline" />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center space-x-2.5">
          <Info className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Loading or Results */}
      {loading ? (
        <div className="py-6">
          <LoadingSpinner text="Checking Relevance, Completeness, Hybrid RAG Retrieval & NLI Verification..." />
        </div>
      ) : result ? (
        <div className="space-y-8 animate-fade-in">
          {/* SECTION A: Question & Generated Response */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center space-x-2">
                <Cpu className="w-4 h-4" />
                <span>A. Question & AI Generated Response</span>
              </span>
              {result.generationMode && (
                <span className="text-[11px] font-mono text-slate-300 bg-navy-950 px-3 py-1 rounded-lg border border-slate-800">
                  Engine: {result.generationMode}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-navy-950/70 p-4 rounded-xl border border-slate-800/90 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Original Question
                </span>
                <p className="text-sm text-sky-200 font-semibold leading-relaxed">
                  {result.question || 'Pasted Response Text'}
                </p>
              </div>
              <div className="md:col-span-2 bg-navy-950/85 p-4 rounded-xl border border-slate-800/90 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Candidate AI Response
                </span>
                <p className="text-sm sm:text-base text-slate-100 font-medium leading-relaxed">
                  {result.generatedResponse}
                </p>
              </div>
            </div>
          </div>

          {/* FINAL HALLUCINATION ASSESSMENT + RELEVANCE & COMPLETENESS */}
          <div className="space-y-5">
            {/* Final Hallucination Assessment Banner */}
            <div
              className={`glass-panel p-6 rounded-2xl border ${assessmentStyle.border} ${assessmentStyle.bg} space-y-3`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center space-x-3.5">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0 ${assessmentStyle.iconBg}`}
                  >
                    <AssessmentIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Final Hallucination & Quality Assessment
                    </span>
                    <h2 className={`text-xl font-extrabold ${assessmentStyle.title}`}>
                      {finalAssessment.category}
                      {finalAssessment.hallucinationDetected ? ' — Hallucination Detected' : ''}
                    </h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${assessmentStyle.badge}`}
                  >
                    Overall: {finalAssessment.category}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-navy-950/90 text-slate-200 border border-slate-700">
                    Factual Claims: {finalAssessment.factualVerificationStatus}
                  </span>
                </div>
              </div>

              {finalAssessment.summary && (
                <p className="text-sm text-slate-200 leading-relaxed pt-1">
                  {finalAssessment.summary}
                </p>
              )}
            </div>

            {/* Answer Quality Cards: Relevance & Completeness */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Answer Relevance Checker */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-fuchsia-500/15 border border-fuchsia-500/30 flex items-center justify-center text-fuchsia-400">
                      <Target className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-100">
                      Answer Relevance Check
                    </h3>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${getRelevanceBadgeStyle(
                      relevance.status
                    )}`}
                  >
                    {relevance.status}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">
                      Relevance Score
                      {relevance.question_intent ? (
                        <span className="ml-2 font-mono text-[10px] text-blue-300 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800/60">
                          Intent: {relevance.question_intent}
                        </span>
                      ) : null}
                    </span>
                    <span className="font-mono font-bold text-slate-100">
                      {relevance.percentage ?? 0}%
                    </span>
                  </div>
                  <div className="w-full bg-navy-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        relevance.status === 'Relevant'
                          ? 'bg-emerald-500'
                          : relevance.status === 'Partially Relevant'
                          ? 'bg-amber-500'
                          : 'bg-fuchsia-500'
                      }`}
                      style={{ width: `${relevance.percentage ?? 0}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-navy-950/70 p-3.5 rounded-xl border border-slate-800/90">
                  {relevance.reason || 'Evaluated question intent against generated response.'}
                </p>
              </div>

              {/* Answer Completeness Checker */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
                      <ListChecks className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-100">
                      Answer Completeness Check
                    </h3>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${getCompletenessBadgeStyle(
                      completeness.status
                    )}`}
                  >
                    {completeness.status}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">Completeness Score</span>
                    <span className="font-mono font-bold text-slate-100">
                      {completeness.percentage ?? 0}%
                    </span>
                  </div>
                  <div className="w-full bg-navy-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        completeness.status === 'Complete'
                          ? 'bg-emerald-500'
                          : completeness.status === 'Partially Complete'
                          ? 'bg-amber-500'
                          : 'bg-sky-500'
                      }`}
                      style={{ width: `${completeness.percentage ?? 0}%` }}
                    />
                  </div>
                </div>

                <div className="bg-navy-950/70 p-3.5 rounded-xl border border-slate-800/90 space-y-2.5">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {completeness.reason || 'Evaluated coverage of essential answer facts.'}
                  </p>
                  {completeness.missingInfo && completeness.missingInfo.length > 0 && (
                    <div className="pt-2 border-t border-slate-800">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 block mb-1.5">
                        Missing Essential Information:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {completeness.missingInfo.map((item, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION B & C: Claim-Level Summary Cards & Overall Confidence Score Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Section B: 4 Claim-Level Summary Cards */}
            <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/15 space-y-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Supported
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">
                  {supportedCount}
                </div>
                <p className="text-xs text-slate-400">Evidence confirms claim</p>
              </div>

              <div className="glass-card p-5 rounded-2xl border border-red-500/30 bg-red-950/15 space-y-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-red-400">
                    Contradicted
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-red-500/15 flex items-center justify-center">
                    <XCircle className="w-4 h-4 text-red-400" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">
                  {hallucinatedCount}
                </div>
                <p className="text-xs text-slate-400">Evidence contradicts claim</p>
              </div>

              <div className="glass-card p-5 rounded-2xl border border-orange-500/30 bg-orange-950/15 space-y-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                    Unsupported
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-orange-500/15 flex items-center justify-center">
                    <AlertCircle className="w-4 h-4 text-orange-400" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">
                  {unsupportedCount}
                </div>
                <p className="text-xs text-slate-400">No sufficient evidence</p>
              </div>

              <div className="glass-card p-5 rounded-2xl border border-amber-500/30 bg-amber-950/15 space-y-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Uncertain
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  </div>
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">
                  {uncertainCount}
                </div>
                <p className="text-xs text-slate-400">Conflicting or inconclusive</p>
              </div>
            </div>

            {/* Section C: Overall Confidence Score */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 mb-1">
                C. Factual Trust Score
              </span>
              <CircularGauge percentage={result.overallConfidence} size={150} />
            </div>
          </div>

          {/* SECTION D: Claim Analysis Table */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-white">
                  D. Extracted Claims & Verification Status
                </h3>
                <p className="text-xs text-slate-400">
                  Claim-level verification breakdown (kept distinct from answer relevance & completeness)
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-blue-300 bg-blue-950/80 px-3.5 py-1.5 rounded-full border border-blue-700/50">
                {claims.length} Claims Extracted
              </span>
            </div>

            <ClaimTable
              claims={claims}
              onViewEvidence={(claim) => setSelectedClaimModal(claim)}
            />
          </div>

          {/* SECTION E: Supporting Evidence */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white">
                E. Supporting Evidence & Source URLs
              </h3>
              <p className="text-xs text-slate-400">
                Retrieved reference passages from Hybrid BM25 + Sentence-BERT / FAISS RAG retrieval
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {claims.map((claim, idx) => (
                <EvidenceCard
                  key={claim.id || claim.claim_id || idx}
                  claimIndex={idx + 1}
                  source={{
                    sourceName:
                      claim.source_name ||
                      claim.source ||
                      claim.sourceName ||
                      'Wikipedia Reference Base',
                    evidence: claim.evidence,
                    status: claim.status,
                    hybrid_score: claim.hybrid_score,
                    similarity_score: claim.similarity_score || claim.confidence,
                    sourceUrl: claim.source_url || claim.sourceUrl,
                    isDemo: false,
                  }}
                />
              ))}
            </div>
          </div>

          {/* SECTION F: Plain-English Verification Summary */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <Info className="w-5 h-5 text-blue-400" />
              <span>F. Plain-English Summary & Takeaway</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-300">
              <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                <span className="font-bold text-emerald-400 uppercase text-[11px] block">
                  1. What did the AI get right?
                </span>
                <p className="text-slate-200 leading-relaxed">
                  {result.plainEnglishSummary?.what_ai_got_right ||
                    (supportedCount > 0
                      ? `The AI accurately stated ${supportedCount} verified statement(s) that match official reference sources.`
                      : 'No statements could be fully verified against reference sources.')}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/30 space-y-2">
                <span className="font-bold text-red-400 uppercase text-[11px] block">
                  2. Did the AI make any mistakes?
                </span>
                <p className="text-slate-200 leading-relaxed">
                  {result.plainEnglishSummary?.did_ai_make_mistakes ||
                    (hallucinatedCount > 0
                      ? `Yes, ${hallucinatedCount} statement(s) contradict reference information (possible AI hallucination).`
                      : 'No direct factual contradictions were detected in this AI response.')}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2">
                <span className="font-bold text-amber-400 uppercase text-[11px] block">
                  3. What should I double-check?
                </span>
                <p className="text-slate-200 leading-relaxed">
                  {result.plainEnglishSummary?.what_to_double_check ||
                    (uncertainCount + unsupportedCount > 0
                      ? `Double-check ${
                          uncertainCount + unsupportedCount
                        } statement(s) that lacked sufficient online evidence.`
                      : 'All extracted statements passed reference verification.')}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Claim Detail Modal */}
      {selectedClaimModal && (
        <DetailModal
          item={selectedClaimModal}
          onClose={() => setSelectedClaimModal(null)}
        />
      )}
    </div>
  );
}
