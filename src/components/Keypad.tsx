import React, { useState } from 'react';
import { Delete, RotateCcw, Percent, Divide, Plus, Minus, X, Equal, ChevronDown, ChevronUp } from 'lucide-react';
import { playKeyClick } from '../services/audioService';

interface KeypadProps {
  onKeyPress: (key: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  onCalculate: () => void;
  onMemoryClear: () => void;
  onMemoryRecall: () => void;
  onMemoryAdd: () => void;
  onMemorySubtract: () => void;
  onMemoryStore: () => void;
  memoryHasValue: boolean;
}

export const Keypad: React.FC<KeypadProps> = ({
  onKeyPress,
  onClear,
  onBackspace,
  onCalculate,
  onMemoryClear,
  onMemoryRecall,
  onMemoryAdd,
  onMemorySubtract,
  onMemoryStore,
  memoryHasValue,
}) => {
  const [isScientific, setIsScientific] = useState(false);

  const handleKey = (key: string, type: 'num' | 'operator' | 'action' = 'num') => {
    playKeyClick(type);
    onKeyPress(key);
  };

  return (
    <div className="w-full space-y-2.5">
      {/* Keypad Top Header: Scientific toggle & Memory buttons */}
      <div className="flex items-center justify-between gap-2 text-xs">
        {/* Memory Bar */}
        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => {
              playKeyClick('action');
              onMemoryClear();
            }}
            disabled={!memoryHasValue}
            className="px-2 py-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none font-mono text-[11px] font-semibold transition-colors"
            title="Memory Clear"
          >
            MC
          </button>
          <button
            onClick={() => {
              playKeyClick('action');
              onMemoryRecall();
            }}
            disabled={!memoryHasValue}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-amber-400 hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none font-mono text-[11px] font-semibold transition-colors"
            title="Memory Recall"
          >
            MR
          </button>
          <button
            onClick={() => {
              playKeyClick('action');
              onMemoryAdd();
            }}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-emerald-400 hover:bg-slate-800 font-mono text-[11px] font-semibold transition-colors"
            title="Memory Add (M+)"
          >
            M+
          </button>
          <button
            onClick={() => {
              playKeyClick('action');
              onMemorySubtract();
            }}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-rose-400 hover:bg-slate-800 font-mono text-[11px] font-semibold transition-colors"
            title="Memory Subtract (M-)"
          >
            M-
          </button>
          <button
            onClick={() => {
              playKeyClick('action');
              onMemoryStore();
            }}
            className="px-2 py-1 rounded-lg text-slate-300 hover:text-indigo-400 hover:bg-slate-800 font-mono text-[11px] font-semibold transition-colors"
            title="Memory Store (MS)"
          >
            MS
          </button>
        </div>

        {/* Scientific Mode Toggle */}
        <button
          onClick={() => {
            playKeyClick('action');
            setIsScientific(!isScientific);
          }}
          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
            isScientific
              ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40 shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800 hover:bg-slate-800'
          }`}
        >
          <span>Scientific</span>
          {isScientific ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Scientific Keypad Section (Collapsible) */}
      {isScientific && (
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80 animate-in fade-in slide-in-from-top-1 duration-200">
          {[
            { label: 'sin', val: 'sin(', title: 'Sine' },
            { label: 'cos', val: 'cos(', title: 'Cosine' },
            { label: 'tan', val: 'tan(', title: 'Tangent' },
            { label: 'π', val: 'π', title: 'Pi (3.14159)' },
            { label: 'e', val: 'e', title: 'Euler number' },
            { label: '√', val: '√(', title: 'Square Root' },
            { label: 'x²', val: '^2', title: 'Square' },
            { label: 'x³', val: '^3', title: 'Cube' },
            { label: 'log', val: 'log10(', title: 'Log base 10' },
            { label: 'ln', val: 'log(', title: 'Natural log' },
            { label: '1/x', val: '1/(', title: 'Reciprocal' },
            { label: '|x|', val: 'abs(', title: 'Absolute Value' },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleKey(item.val, 'operator')}
              title={item.title}
              className="py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 active:bg-slate-600 text-slate-200 font-mono text-xs font-medium border border-slate-700/60 hover:border-slate-600 transition-all active:scale-95 shadow-sm"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Standard Keypad Grid */}
      <div className="grid grid-cols-4 gap-2 md:gap-2.5">
        {/* Row 1 */}
        <button
          onClick={() => {
            playKeyClick('clear');
            onClear();
          }}
          className="py-3.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 active:bg-rose-500/30 text-rose-400 font-bold text-sm md:text-base border border-rose-500/20 transition-all active:scale-95 shadow-sm"
          title="All Clear (Escape)"
        >
          AC
        </button>

        <button
          onClick={() => {
            playKeyClick('clear');
            onBackspace();
          }}
          className="py-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 active:bg-slate-600 text-slate-300 font-medium text-sm md:text-base border border-slate-700/60 transition-all active:scale-95 flex items-center justify-center shadow-sm"
          title="Backspace"
        >
          <Delete className="w-5 h-5" />
        </button>

        <button
          onClick={() => handleKey('(', 'operator')}
          className="py-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 active:bg-slate-600 text-slate-300 font-mono font-medium text-base border border-slate-700/60 transition-all active:scale-95 shadow-sm"
        >
          ( )
        </button>

        <button
          onClick={() => handleKey('/', 'operator')}
          className="py-3.5 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/30 active:bg-indigo-600/40 text-indigo-300 font-bold text-lg border border-indigo-500/30 transition-all active:scale-95 flex items-center justify-center shadow-sm"
          title="Divide"
        >
          ÷
        </button>

        {/* Row 2 */}
        {['7', '8', '9'].map((n) => (
          <button
            key={n}
            onClick={() => handleKey(n, 'num')}
            className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 active:bg-slate-750 text-slate-100 font-mono font-semibold text-lg md:text-xl border border-slate-800 hover:border-slate-700 transition-all active:scale-95 shadow-sm"
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => handleKey('*', 'operator')}
          className="py-3.5 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/30 active:bg-indigo-600/40 text-indigo-300 font-bold text-lg border border-indigo-500/30 transition-all active:scale-95 flex items-center justify-center shadow-sm"
          title="Multiply"
        >
          ×
        </button>

        {/* Row 3 */}
        {['4', '5', '6'].map((n) => (
          <button
            key={n}
            onClick={() => handleKey(n, 'num')}
            className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 active:bg-slate-750 text-slate-100 font-mono font-semibold text-lg md:text-xl border border-slate-800 hover:border-slate-700 transition-all active:scale-95 shadow-sm"
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => handleKey('-', 'operator')}
          className="py-3.5 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/30 active:bg-indigo-600/40 text-indigo-300 font-bold text-xl border border-indigo-500/30 transition-all active:scale-95 flex items-center justify-center shadow-sm"
          title="Subtract"
        >
          −
        </button>

        {/* Row 4 */}
        {['1', '2', '3'].map((n) => (
          <button
            key={n}
            onClick={() => handleKey(n, 'num')}
            className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 active:bg-slate-750 text-slate-100 font-mono font-semibold text-lg md:text-xl border border-slate-800 hover:border-slate-700 transition-all active:scale-95 shadow-sm"
          >
            {n}
          </button>
        ))}
        <button
          onClick={() => handleKey('+', 'operator')}
          className="py-3.5 rounded-2xl bg-indigo-600/20 hover:bg-indigo-600/30 active:bg-indigo-600/40 text-indigo-300 font-bold text-xl border border-indigo-500/30 transition-all active:scale-95 flex items-center justify-center shadow-sm"
          title="Add"
        >
          +
        </button>

        {/* Row 5 */}
        <button
          onClick={() => handleKey('%', 'operator')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 active:bg-slate-750 text-slate-300 font-mono font-semibold text-base border border-slate-800 hover:border-slate-700 transition-all active:scale-95 shadow-sm"
          title="Percentage"
        >
          %
        </button>

        <button
          onClick={() => handleKey('0', 'num')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 active:bg-slate-750 text-slate-100 font-mono font-semibold text-lg md:text-xl border border-slate-800 hover:border-slate-700 transition-all active:scale-95 shadow-sm"
        >
          0
        </button>

        <button
          onClick={() => handleKey('.', 'num')}
          className="py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 active:bg-slate-750 text-slate-100 font-mono font-bold text-xl border border-slate-800 hover:border-slate-700 transition-all active:scale-95 shadow-sm"
          title="Decimal Point"
        >
          .
        </button>

        <button
          onClick={() => {
            playKeyClick('success');
            onCalculate();
          }}
          className="py-3.5 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 active:scale-95 text-white font-bold text-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center transition-all"
          title="Calculate (Enter)"
        >
          =
        </button>
      </div>
    </div>
  );
};
