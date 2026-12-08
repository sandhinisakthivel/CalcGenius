import React, { useState } from 'react';
import { HistoryItem } from '../types/calculator';
import { X, Trash2, Copy, Check, CornerDownLeft, Shield, Clock, Search } from 'lucide-react';
import { playKeyClick } from '../services/audioService';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelectHistoryItem: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectHistoryItem,
  onClearHistory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  if (!isOpen) return null;

  const filtered = history.filter(
    (item) =>
      item.query.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.formattedResult.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCopy = (item: HistoryItem) => {
    playKeyClick('action');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(item.numericResult || item.formattedResult);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-sm text-slate-100">Calculation History</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
              {history.length}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button
                onClick={() => {
                  playKeyClick('clear');
                  setShowConfirmClear(true);
                }}
                className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
                title="Clear all history"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => {
                playKeyClick('action');
                onClose();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clear Confirmation Dialog */}
        {showConfirmClear && (
          <div className="p-3 bg-rose-500/10 border-b border-rose-500/20 text-rose-200 text-xs flex items-center justify-between">
            <span>Permanently delete all calculation history?</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playKeyClick('clear');
                  onClearHistory();
                  setShowConfirmClear(false);
                }}
                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded font-medium"
              >
                Delete
              </button>
              <button
                onClick={() => setShowConfirmClear(false)}
                className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Search */}
        <div className="p-3 border-b border-slate-800">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search past calculations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-2">
              <Clock className="w-8 h-8 opacity-40" />
              <p className="text-sm font-medium">No calculation history yet</p>
              <p className="text-xs text-slate-600 max-w-xs">
                Calculations you perform will appear here for easy reference and re-use.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700 hover:bg-slate-950 transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <span className="uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono text-[10px]">
                    {item.calculationType}
                  </span>
                </div>

                <div className="text-xs text-slate-300 font-medium break-words">
                  {item.query}
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                  <span className="font-mono font-bold text-sm text-emerald-400 truncate max-w-[200px]">
                    {item.formattedResult || item.numericResult}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleCopy(item)}
                      className="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                      title="Copy result"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        playKeyClick('action');
                        onSelectHistoryItem(item);
                        onClose();
                      }}
                      className="px-2 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-all text-xs flex items-center gap-1 font-medium"
                      title="Load into calculator"
                    >
                      <span>Load</span>
                      <CornerDownLeft className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Privacy Footer Guarantee */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 text-[11px] text-slate-500 flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Privacy Guaranteed: Your history is stored 100% locally on your browser.</span>
        </div>
      </div>
    </div>
  );
};
