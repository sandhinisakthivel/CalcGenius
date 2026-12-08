import React, { useRef, useEffect } from 'react';
import { Sparkles, ArrowRight, CornerDownLeft, X, AlertCircle } from 'lucide-react';
import { playKeyClick } from '../services/audioService';

interface NaturalInputProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: (val?: string) => void;
  isLoading: boolean;
  clarificationMessage?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const SAMPLE_PROMPTS = [
  'What is 18% of 2450?',
  'Split ₹3600 among 5 friends and add a 10% tip',
  'I scored 72 out of 90. Calculate my percentage.',
  'A product costs ₹5000 with a 20% discount. What is the final price?',
  'If I save ₹2000 every month for 3 years, how much will I save?',
  'Solve 2x + 5 = 15 and explain every step',
];

export const NaturalInput: React.FC<NaturalInputProps> = ({
  value,
  onChange,
  onSubmit,
  isLoading,
  clarificationMessage,
  inputRef,
}) => {
  const localRef = useRef<HTMLInputElement | null>(null);
  const activeRef = inputRef || localRef;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isLoading) return;
    playKeyClick('action');
    onSubmit();
  };

  const handleChipClick = (prompt: string) => {
    playKeyClick('action');
    onChange(prompt);
    onSubmit(prompt);
    if (activeRef.current) {
      activeRef.current.focus();
    }
  };

  return (
    <div className="w-full space-y-2.5">
      {/* Ambiguity clarification alert if needed */}
      {clarificationMessage && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm flex items-start gap-2.5 animate-in fade-in slide-in-from-top-1 duration-200">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-amber-300">Clarification Needed</p>
            <p className="text-xs text-amber-200/90 leading-relaxed">{clarificationMessage}</p>
          </div>
        </div>
      )}

      {/* Main Natural Language Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="relative group flex items-center w-full rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-xl shadow-black/20 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all overflow-hidden"
      >
        <div className="pl-4 text-indigo-400 flex items-center justify-center">
          <Sparkles className="w-5 h-5 transition-transform group-focus-within:rotate-12 duration-300" />
        </div>

        <input
          ref={activeRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ask in natural language or enter formula (e.g. Split ₹3600 among 5 with 10% tip...)"
          className="w-full py-4 px-3 bg-transparent text-slate-100 placeholder:text-slate-400/80 text-sm md:text-base focus:outline-none font-medium"
        />

        {value && (
          <button
            type="button"
            onClick={() => {
              playKeyClick('clear');
              onChange('');
              activeRef.current?.focus();
            }}
            className="p-1.5 mr-1 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors"
            title="Clear input"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="mr-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 disabled:opacity-40 text-white font-semibold text-xs md:text-sm flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all active:scale-95"
        >
          {isLoading ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Solving...</span>
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <span>Calculate</span>
              <CornerDownLeft className="w-3.5 h-3.5 opacity-70" />
            </span>
          )}
        </button>
      </form>

      {/* Suggestion Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
          <span>Try:</span>
        </span>
        {SAMPLE_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleChipClick(prompt)}
            className="shrink-0 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-slate-100 border border-slate-700/50 hover:border-slate-600 transition-colors text-xs flex items-center gap-1 group"
          >
            <span className="truncate max-w-[200px] sm:max-w-none">{prompt}</span>
            <ArrowRight className="w-3 h-3 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all text-emerald-400" />
          </button>
        ))}
      </div>
    </div>
  );
};
