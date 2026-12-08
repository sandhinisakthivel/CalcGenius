import React from 'react';
import { X, Keyboard } from 'lucide-react';
import { playKeyClick } from '../services/audioService';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Enter / =', desc: 'Calculate expression or natural language problem' },
    { key: 'Escape', desc: 'Clear all (AC)' },
    { key: 'Backspace', desc: 'Delete last character' },
    { key: '0 - 9', desc: 'Enter numbers' },
    { key: '+ - * /', desc: 'Basic arithmetic operators (+, −, ×, ÷)' },
    { key: '^', desc: 'Power / exponent (e.g. 2^3)' },
    { key: '%', desc: 'Percentage' },
    { key: '( and )', desc: 'Parentheses for grouped operations' },
    { key: 'H', desc: 'Open / close calculation history' },
    { key: 'W', desc: 'Switch to What-If comparison sandbox' },
    { key: '?', desc: 'Toggle keyboard shortcuts guide' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-5 space-y-4 animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-sm text-slate-100">Keyboard Shortcuts</h3>
          </div>
          <button
            onClick={() => {
              playKeyClick('action');
              onClose();
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          {shortcuts.map((sc, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-2 px-2.5 rounded-xl bg-slate-950/60 border border-slate-850 text-xs"
            >
              <span className="text-slate-300 font-medium">{sc.desc}</span>
              <kbd className="px-2 py-1 rounded bg-slate-800 text-emerald-400 font-mono font-bold text-[11px] border border-slate-700 shadow-sm">
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-2 text-center text-xs text-slate-500">
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">Esc</kbd> anytime to close
        </div>
      </div>
    </div>
  );
};
