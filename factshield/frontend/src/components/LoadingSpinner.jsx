import React, { useState, useEffect } from 'react';
import { Shield, Cpu, Database, Search, CheckCircle2 } from 'lucide-react';

export default function LoadingSpinner({ text = "Verifying claims..." }) {
  const steps = [
    { title: "Querying LLM Engine", icon: Cpu },
    { title: "Deconstructing Factual Claims", icon: Search },
    { title: "FAISS RAG Vector Retrieval", icon: Database },
    { title: "Running RoBERTa NLI Inferencing", icon: Shield },
    { title: "Synthesizing Confidence Score", icon: CheckCircle2 }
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
    <div className="glass-panel p-10 rounded-2xl border border-blue-500/30 bg-navy-900/90 text-center max-w-md mx-auto shadow-2xl space-y-6 animate-pulse">
      <div className="relative inline-flex items-center justify-center">
        <div className="w-20 h-20 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin flex items-center justify-center"></div>
        <div className="absolute w-12 h-12 rounded-full bg-blue-600/30 flex items-center justify-center text-blue-400">
          <StepIcon className="w-6 h-6 animate-bounce" />
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-bold text-white tracking-wide">{text}</h3>
        <p className="text-xs font-semibold text-blue-400 font-mono transition-all duration-300">
          Step {currentStep + 1} of 5: {steps[currentStep].title}
        </p>
      </div>

      <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
        <div
          className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-all duration-500"
          style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        ></div>
      </div>
    </div>
  );
}
