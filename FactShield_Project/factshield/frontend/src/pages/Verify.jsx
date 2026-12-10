import React, { useState } from 'react';
import { verifyApi, DEMO_VERIFICATION_EXAMPLES } from '../services/api';
import CircularGauge from '../components/CircularGauge';
import ClaimTable from '../components/ClaimTable';
import EvidenceCard from '../components/EvidenceCard';
import DetailModal from '../components/DetailModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { Shield, Sparkles, FileText, CheckCircle2, XCircle, AlertTriangle, Cpu, RefreshCw, Info, ArrowRight, HelpCircle } from 'lucide-react';

export default function Verify() {
  const [activeTab, setActiveTab] = useState('question'); // 'question' or 'response'
  const [questionInput, setQuestionInput] = useState('Who invented the telephone?');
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
    try {
      const data = await verifyApi.verifyResponse({
        text: responseInput,
        mode: responseInput.includes('Mars') ? 'multi' : 'standard'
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
    if (type === 'telephone') {
      setActiveTab('question');
      setQuestionInput('Who invented the telephone?');
      setResult(DEMO_VERIFICATION_EXAMPLES.telephone);
    } else if (type === 'mars') {
      setActiveTab('response');
      setResponseInput(DEMO_VERIFICATION_EXAMPLES.multiState.generatedResponse);
      setResult(DEMO_VERIFICATION_EXAMPLES.multiState);
    }
  };

  const claims = result?.claims || [];
  const supportedCount = claims.filter(c => (c.status || '').toLowerCase() === 'supported').length;
  const hallucinatedCount = claims.filter(c => (c.status || '').toLowerCase() === 'contradicted').length;
  const uncertainCount = claims.filter(c => (c.status || '').toLowerCase() === 'uncertain').length;

  return (
    <div className="space-y-10 py-6 max-w-7xl mx-auto px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <Shield className="w-7 h-7 text-brand-blue" />
            <h1 className="text-3xl font-extrabold text-white">Verify AI Response</h1>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Detect hallucinations, verify claims against trusted knowledge sources, and compute confidence scores.
          </p>
        </div>

        {/* Demo Example Shortcuts */}
        <div className="flex items-center space-x-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 font-semibold px-2">Load Demo:</span>
          <button
            onClick={() => loadExample('telephone')}
            className="px-3 py-1.5 text-xs font-medium bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 rounded-lg border border-blue-500/30 transition-colors"
          >
            Supported Case (Telephone)
          </button>
          <button
            onClick={() => loadExample('mars')}
            className="px-3 py-1.5 text-xs font-medium bg-purple-600/20 text-purple-300 hover:bg-purple-600/30 rounded-lg border border-purple-500/30 transition-colors"
          >
            Multi-State Case (Mars)
          </button>
        </div>
      </div>

      {/* Input Options Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        {/* Input Option Selector Tabs */}
        <div className="flex border-b border-slate-800">
          <button
            onClick={() => setActiveTab('question')}
            className={`flex items-center space-x-2 px-6 py-3 font-semibold text-sm border-b-2 transition-all ${
              activeTab === 'question'
                ? 'border-blue-500 text-blue-400 bg-blue-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Option 1: Enter Question</span>
          </button>
          <button
            onClick={() => setActiveTab('response')}
            className={`flex items-center space-x-2 px-6 py-3 font-semibold text-sm border-b-2 transition-all ${
              activeTab === 'response'
                ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-200'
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
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                User Question / Prompt
              </label>
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="e.g. Who invented the telephone?"
                className="w-full px-4 py-3.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm font-medium"
                required
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 flex items-center space-x-2 text-sm disabled:opacity-50 transition-all"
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
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Pasted AI Response Text
              </label>
              <textarea
                value={responseInput}
                onChange={(e) => setResponseInput(e.target.value)}
                rows={4}
                placeholder="Paste LLM output text here..."
                className="w-full px-4 py-3 bg-slate-900/90 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm font-medium leading-relaxed"
                required
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 flex items-center space-x-2 text-sm disabled:opacity-50 transition-all"
              >
                <Shield className="w-4 h-4" />
                <span>Verify Response</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* RAG Verification Workflow Flowchart Indicator */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 text-center space-y-2">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">FactShield Verification Workflow Pipeline</span>
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono text-slate-300 pt-1">
          <span className="px-2.5 py-1 bg-slate-800 rounded border border-slate-700">User Query</span>
          <span>↓</span>
          <span className="px-2.5 py-1 bg-blue-950/80 text-blue-300 rounded border border-blue-800">LLM Response</span>
          <span>↓</span>
          <span className="px-2.5 py-1 bg-indigo-950/80 text-indigo-300 rounded border border-indigo-800">Claim Extraction</span>
          <span>↓</span>
          <span className="px-2.5 py-1 bg-purple-950/80 text-purple-300 rounded border border-purple-800">FAISS RAG</span>
          <span>↓</span>
          <span className="px-2.5 py-1 bg-pink-950/80 text-pink-300 rounded border border-pink-800">Semantic Similarity</span>
          <span>↓</span>
          <span className="px-2.5 py-1 bg-teal-950/80 text-teal-300 rounded border border-teal-800">RoBERTa NLI</span>
          <span>↓</span>
          <span className="px-2.5 py-1 bg-emerald-950/80 text-emerald-300 font-bold rounded border border-emerald-800">Verified Result</span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center space-x-2">
          <Info className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Loading State Animation */}
      {loading ? (
        <LoadingSpinner text="Processing RAG Retrieval & NLI Fact Check..." />
      ) : result ? (
        <div className="space-y-10">
          {/* SECTION A: AI Generated Response */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-blue-400" />
                <span>A. AI Generated Response</span>
              </span>
              <span className="text-[11px] font-mono text-slate-500">Query: "{result.question || 'Pasted AI Text'}"</span>
            </div>
            <p className="text-base text-slate-100 font-medium leading-relaxed bg-slate-900/80 p-5 rounded-xl border border-slate-800">
              {result.generatedResponse}
            </p>
          </div>

          {/* SECTION B & C: Summary Cards & Overall Confidence Score Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {/* Section B: Summary Cards */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Card 1: Verified */}
              <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 space-y-2 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Verified Claims</span>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">{supportedCount}</div>
                <p className="text-xs text-slate-400">Supported by retrieved evidence</p>
              </div>

              {/* Card 2: Potential Hallucinations */}
              <div className="glass-card p-5 rounded-2xl border border-red-500/30 bg-red-950/20 space-y-2 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-red-400">Potential Hallucinations</span>
                  <XCircle className="w-5 h-5 text-red-400" />
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">{hallucinatedCount}</div>
                <p className="text-xs text-slate-400">Contradicted by evidence</p>
              </div>

              {/* Card 3: Uncertain */}
              <div className="glass-card p-5 rounded-2xl border border-amber-500/30 bg-amber-950/20 space-y-2 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Uncertain Claims</span>
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                </div>
                <div className="text-3xl font-extrabold text-white font-mono">{uncertainCount}</div>
                <p className="text-xs text-slate-400">Insufficient evidence match</p>
              </div>
            </div>

            {/* Section C: Overall Confidence Score */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                C. Overall Confidence Score
              </span>
              <CircularGauge percentage={result.overallConfidence} size={150} />
            </div>
          </div>

          {/* SECTION D: Claim Analysis Table */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">D. Claim Analysis</h3>
                <p className="text-xs text-slate-400">Individual claim status breakdown and NLI confidence scores</p>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-400 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                {claims.length} Claims Extracted
              </span>
            </div>

            <ClaimTable
              claims={claims}
              onViewEvidence={(claim) => setSelectedClaimModal(claim)}
            />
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
