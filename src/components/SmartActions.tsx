import React from 'react';
import { ArrowUpRight, Zap } from 'lucide-react';
import { SmartAction } from '../types/calculator';
import { playKeyClick } from '../services/audioService';

interface SmartActionsProps {
  actions: SmartAction[];
  onSelectAction: (prompt: string) => void;
}

export const SmartActions: React.FC<SmartActionsProps> = ({
  actions,
  onSelectAction,
}) => {
  if (!actions || actions.length === 0) return null;

  return (
    <div className="w-full space-y-2 animate-in fade-in duration-200">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
        <Zap className="w-3.5 h-3.5 text-amber-400" />
        <span>Smart Suggested Follow-ups</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {actions.map((act) => (
          <button
            key={act.id}
            onClick={() => {
              playKeyClick('action');
              onSelectAction(act.prompt);
            }}
            className="group px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-indigo-600/20 text-slate-200 hover:text-indigo-200 border border-slate-700/80 hover:border-indigo-500/40 text-xs font-medium flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
          >
            <span>{act.label}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        ))}
      </div>
    </div>
  );
};
