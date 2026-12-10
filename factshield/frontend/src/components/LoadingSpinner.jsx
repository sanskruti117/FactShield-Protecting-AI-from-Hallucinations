import React, { useState, useEffect } from 'react';
import { Shield, Cpu, Database, Search, CheckCircle2 } from 'lucide-react';

export default function LoadingSpinner({ text = 'Verifying claims...' }) {
  const steps = [
    { title: 'Querying LLM Engine', icon: Cpu },
    { title: 'Deconstructing Factual Claims', icon: Search },
    { title: 'FAISS + BM25 Hybrid Retrieval', icon: Database },
    { title: 'Running RoBERTa NLI Inferencing', icon: Shield },
    { title: 'Synthesizing Confidence Score', icon: CheckCircle2 },
  ];

  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 600);
    return () => clearInterval(timer);
  }, [steps.length]);

  const StepIcon = steps[currentStep].icon;

  return (
    <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-blue-500/30 bg-navy-900/95 text-center max-w-lg mx-auto shadow-glow-blue space-y-6">
      <div className="relative inline-flex items-center justify-center">
        <div className="w-20 h-20 rounded-full border-4 border-blue-500/15 border-t-blue-500 animate-spin" />
        <div className="absolute w-12 h-12 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
          <StepIcon className="w-6 h-6" />
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-bold text-white tracking-tight">{text}</h3>
        <p className="text-xs font-semibold text-blue-400 font-mono">
          Step {currentStep + 1} of {steps.length}: {steps[currentStep].title}
        </p>
      </div>

      {/* Step Indicators */}
      <div className="space-y-2.5 text-left">
        <div className="w-full bg-navy-950 rounded-full h-2 overflow-hidden border border-slate-800">
          <div
            className="bg-gradient-to-r from-blue-600 via-sky-500 to-indigo-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {steps.map((s, idx) => (
            <div
              key={s.title}
              className={`h-1 rounded-full transition-colors ${
                idx <= currentStep ? 'bg-blue-500' : 'bg-slate-800'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
