import React, { useState } from 'react';
import { Copy, Check, BookOpen, Sparkles, Database } from 'lucide-react';
import { CalculationResult } from '../types/calculator';
import { playKeyClick } from '../services/audioService';

interface DisplayProps {
  currentInput: string;
  result: CalculationResult | null;
  memoryValue: number;
  showSteps: boolean;
  onToggleSteps: () => void;
  onOpenWhatIf: () => void;
}

export const Display: React.FC<DisplayProps> = ({
  currentInput,
  result,
  memoryValue,
  showSteps,
  onToggleSteps,
  onOpenWhatIf,
}) => {
  const [copied, setCopied] = useState(false);

  const displayFormula = result ? result.formula || result.query : currentInput || '0';
  const displayResult = result ? result.formattedResult || result.numericResult : '0';

  const handleCopy = () => {
    playKeyClick('action');
    const textToCopy = result ? result.numericResult || result.formattedResult : currentInput;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Dynamically shrink font size if result is very long
  const resultLength = displayResult.length;
  let textSizeClass = 'text-3xl sm:text-4xl md:text-5xl';
  if (resultLength > 20) {
    textSizeClass = 'text-xl sm:text-2xl md:text-3xl';
  } else if (resultLength > 12) {
    textSizeClass = 'text-2xl sm:text-3xl md:text-4xl';
  }

  return (
    <div className="w-full rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 p-5 shadow-2xl relative overflow-hidden transition-all">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Meta Bar */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          {memoryValue !== 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[11px] font-mono font-medium">
              <Database className="w-3 h-3" />
              <span>M = {memoryValue}</span>
            </span>
          )}

          {result && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                result.isExact
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
              }`}
            >
              {result.isExact ? 'Exact Result' : 'Approximate'}
            </span>
          )}

          {result && (
            <span className="hidden sm:inline-block text-[11px] text-slate-400 font-mono">
              Type: {result.calculationType.toUpperCase()}
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1">
          {result && (
            <button
              onClick={() => {
                playKeyClick('action');
                onOpenWhatIf();
              }}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-medium flex items-center gap-1 transition-colors"
              title="Compare What-If scenarios"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">What If?</span>
            </button>
          )}

          {result && result.steps && result.steps.length > 0 && (
            <button
              onClick={() => {
                playKeyClick('action');
                onToggleSteps();
              }}
              className={`px-2.5 py-1 rounded-lg border text-xs font-medium flex items-center gap-1 transition-colors ${
                showSteps
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
              title="Show step-by-step breakdown"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showSteps ? 'Hide Steps' : 'Explain Steps'}</span>
            </button>
          )}

          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-700 relative"
            title="Copy result to clipboard"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied && (
              <span className="absolute -bottom-7 right-0 text-[10px] bg-emerald-500 text-white px-1.5 py-0.5 rounded shadow font-sans whitespace-nowrap">
                Copied!
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Formula / Expression Preview */}
      <div className="w-full text-right overflow-x-auto no-scrollbar font-mono text-sm md:text-base text-slate-400 min-h-[1.5rem] tracking-wide select-all">
        {displayFormula}
      </div>

      {/* Main Result Display */}
      <div className="w-full text-right overflow-x-auto no-scrollbar py-2">
        <span
          className={`font-mono font-bold tracking-tight text-white select-all break-words ${textSizeClass}`}
        >
          {displayResult}
        </span>
      </div>
    </div>
  );
};
