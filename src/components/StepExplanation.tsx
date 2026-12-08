import React, { useState } from 'react';
import { CalculationResult } from '../types/calculator';
import { Lightbulb, CheckCircle2, ChevronRight, HelpCircle, BookOpen } from 'lucide-react';
import { playKeyClick } from '../services/audioService';

interface StepExplanationProps {
  result: CalculationResult;
  onClose: () => void;
}

export const StepExplanation: React.FC<StepExplanationProps> = ({ result, onClose }) => {
  const [explainSimply, setExplainSimply] = useState(false);

  return (
    <div className="w-full rounded-2xl bg-slate-900/95 border border-indigo-500/30 p-5 shadow-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
      {/* Header with Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
              <span>Step-by-Step Learning Breakdown</span>
              {result.isExact ? (
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-normal">
                  Exact
                </span>
              ) : (
                <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded font-normal">
                  Approximation
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              {result.steps?.length || 0} logical steps evaluated
            </p>
          </div>
        </div>

        {/* Simplified Explanation Switch */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <button
            onClick={() => {
              playKeyClick('action');
              setExplainSimply(false);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
              !explainSimply
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Mathematical Steps
          </button>
          <button
            onClick={() => {
              playKeyClick('action');
              setExplainSimply(true);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
              explainSimply
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Explain Simply</span>
          </button>
        </div>
      </div>

      {/* Simplified Metaphor View (ELI5) */}
      {explainSimply ? (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-100 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-amber-300 text-sm">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <span>Simple Metaphor & Concept Explanation</span>
          </div>
          <p className="text-sm leading-relaxed text-amber-100/90 font-sans">
            {result.simpleExplanation ||
              'This calculation evaluates the expression step-by-step according to universal mathematical principles.'}
          </p>
        </div>
      ) : (
        /* Detailed Step-by-Step Sequence */
        <div className="space-y-3">
          {result.steps?.map((step, index) => (
            <div
              key={index}
              className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/90 space-y-2 relative"
            >
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                  {index + 1}
                </span>
                <h4 className="text-xs font-semibold text-slate-200">{step.title}</h4>
              </div>

              <p className="text-xs text-slate-400 pl-7 leading-relaxed font-sans">
                {step.explanation}
              </p>

              {step.math && (
                <div className="ml-7 p-2.5 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs text-emerald-400 overflow-x-auto select-all">
                  {step.math}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Footer conclusion */}
      <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80">
        <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
          <CheckCircle2 className="w-4 h-4" />
          <span>Final Verified Result: {result.formattedResult || result.numericResult}</span>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-200 transition-colors font-medium text-xs px-2 py-1 rounded hover:bg-slate-800"
        >
          Close Breakdown
        </button>
      </div>
    </div>
  );
};
