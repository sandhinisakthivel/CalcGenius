/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { NaturalInput } from './components/NaturalInput';
import { Display } from './components/Display';
import { Keypad } from './components/Keypad';
import { StepExplanation } from './components/StepExplanation';
import { SmartActions } from './components/SmartActions';
import { WhatIfSimulator } from './components/WhatIfSimulator';
import { HistoryDrawer } from './components/HistoryDrawer';
import { ShortcutsModal } from './components/ShortcutsModal';
import { CalculationResult, HistoryItem } from './types/calculator';
import { processCalculation, checkServerHealth, ServerHealth } from './services/calculatorService';
import { initAudio, isSoundEnabled, toggleSound, playKeyClick } from './services/audioService';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'calculator' | 'whatif'>('calculator');
  const [serverHealth, setServerHealth] = useState<ServerHealth>({
    status: 'checking',
    hasAiKey: false,
    engine: 'local-deterministic',
  });

  // Calculator State
  const [input, setInput] = useState<string>('');
  const [activeResult, setActiveResult] = useState<CalculationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showSteps, setShowSteps] = useState<boolean>(false);
  const [memoryValue, setMemoryValue] = useState<number>(0);
  const [clarificationMessage, setClarificationMessage] = useState<string | undefined>(undefined);

  // History & Modals
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  // Initialize theme, audio, and load history on mount
  useEffect(() => {
    initAudio();
    setSoundEnabled(isSoundEnabled());

    const savedTheme = localStorage.getItem('calcgenius_theme') as 'dark' | 'light' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else {
      document.documentElement.classList.add('dark');
    }

    const savedHistory = localStorage.getItem('calcgenius_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }

    const savedMemory = localStorage.getItem('calcgenius_memory');
    if (savedMemory) {
      setMemoryValue(parseFloat(savedMemory) || 0);
    }

    checkServerHealth().then((h) => setServerHealth(h));
  }, []);

  // Save history to localStorage
  const saveToHistory = (newResult: CalculationResult) => {
    if (newResult.isAmbiguous || newResult.numericResult === 'Error') return;

    setHistory((prev) => {
      const updated = [newResult, ...prev.filter((h) => h.id !== newResult.id)].slice(0, 100);
      localStorage.setItem('calcgenius_history', JSON.stringify(updated));
      return updated;
    });
  };

  // Toggle Dark/Light Theme
  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('calcgenius_theme', nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  };

  // Toggle Sound
  const handleToggleSound = () => {
    const enabled = toggleSound();
    setSoundEnabled(enabled);
  };

  // Execute Calculation
  const handleCalculate = async (customQuery?: string) => {
    const queryToRun = customQuery || input;
    if (!queryToRun || !queryToRun.trim() || isLoading) return;

    setIsLoading(true);
    setClarificationMessage(undefined);

    try {
      const currentNumeric = activeResult ? activeResult.numericResult : undefined;
      const res = await processCalculation(queryToRun, currentNumeric);

      setActiveResult(res);

      if (res.isAmbiguous && res.clarificationQuestion) {
        setClarificationMessage(res.clarificationQuestion);
      } else {
        saveToHistory(res);
        // Automatically show steps if user asked for "explain every step" or similar
        if (/explain|steps|why|how/i.test(queryToRun)) {
          setShowSteps(true);
        }
      }
    } catch (err: any) {
      console.error('Calculation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Keypad presses
  const handleKeypadPress = (char: string) => {
    setInput((prev) => prev + char);
  };

  const handleClear = () => {
    setInput('');
    setActiveResult(null);
    setClarificationMessage(undefined);
    setShowSteps(false);
  };

  const handleBackspace = () => {
    setInput((prev) => prev.slice(0, -1));
  };

  // Memory Actions
  const handleMemoryClear = () => {
    setMemoryValue(0);
    localStorage.removeItem('calcgenius_memory');
  };

  const handleMemoryRecall = () => {
    setInput((prev) => prev + String(memoryValue));
  };

  const handleMemoryStore = () => {
    const val = activeResult ? parseFloat(activeResult.numericResult) : parseFloat(input);
    if (!isNaN(val)) {
      setMemoryValue(val);
      localStorage.setItem('calcgenius_memory', String(val));
    }
  };

  const handleMemoryAdd = () => {
    const val = activeResult ? parseFloat(activeResult.numericResult) : parseFloat(input);
    if (!isNaN(val)) {
      const updated = memoryValue + val;
      setMemoryValue(updated);
      localStorage.setItem('calcgenius_memory', String(updated));
    }
  };

  const handleMemorySubtract = () => {
    const val = activeResult ? parseFloat(activeResult.numericResult) : parseFloat(input);
    if (!isNaN(val)) {
      const updated = memoryValue - val;
      setMemoryValue(updated);
      localStorage.setItem('calcgenius_memory', String(updated));
    }
  };

  // Clear History
  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('calcgenius_history');
  };

  // Re-use History Item
  const handleSelectHistoryItem = (item: HistoryItem) => {
    setInput(item.query);
    setActiveResult(item);
    setShowSteps(false);
  };

  // Global Keyboard event handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is actively typing in the text input, except Enter or Escape
      const isInputFocused = document.activeElement === inputRef.current;

      if (e.key === 'Escape') {
        if (isHistoryOpen) {
          setIsHistoryOpen(false);
          return;
        }
        if (isShortcutsOpen) {
          setIsShortcutsOpen(false);
          return;
        }
        handleClear();
        return;
      }

      if (e.key === '?' && !isInputFocused) {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }

      if ((e.key === 'h' || e.key === 'H') && !isInputFocused && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setIsHistoryOpen((prev) => !prev);
        return;
      }

      if ((e.key === 'w' || e.key === 'W') && !isInputFocused && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setActiveTab((prev) => (prev === 'calculator' ? 'whatif' : 'calculator'));
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        handleCalculate();
        return;
      }

      // If not focusing text input, let user type numbers and standard operators directly into keypad
      if (!isInputFocused && !e.ctrlKey && !e.metaKey) {
        if (/^[0-9]$/.test(e.key)) {
          e.preventDefault();
          playKeyClick('num');
          setInput((prev) => prev + e.key);
        } else if (['+', '-', '*', '/', '.', '(', ')', '^', '%'].includes(e.key)) {
          e.preventDefault();
          playKeyClick('operator');
          setInput((prev) => prev + e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          playKeyClick('clear');
          handleBackspace();
        } else if (e.key === '=') {
          e.preventDefault();
          handleCalculate();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [input, activeResult, isHistoryOpen, isShortcutsOpen]);

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
        theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
      }`}
    >
      {/* Top Navbar */}
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        serverHealth={serverHealth}
        historyCount={history.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col gap-6">
        {/* TAB 1: Smart & Magic Calculator */}
        {activeTab === 'calculator' ? (
          <div className="flex flex-col gap-5 w-full">
            {/* Natural Language Search / Query Bar */}
            <NaturalInput
              value={input}
              onChange={setInput}
              onSubmit={(custom) => handleCalculate(custom)}
              isLoading={isLoading}
              clarificationMessage={clarificationMessage}
              inputRef={inputRef}
            />

            {/* Display Component */}
            <Display
              currentInput={input}
              result={activeResult}
              memoryValue={memoryValue}
              showSteps={showSteps}
              onToggleSteps={() => setShowSteps(!showSteps)}
              onOpenWhatIf={() => setActiveTab('whatif')}
            />

            {/* Contextual Smart Action Pills */}
            {activeResult && activeResult.smartActions && (
              <SmartActions
                actions={activeResult.smartActions}
                onSelectAction={(prompt) => {
                  setInput(prompt);
                  handleCalculate(prompt);
                }}
              />
            )}

            {/* Step-by-Step Learning Explanation (Expandable) */}
            {showSteps && activeResult && (
              <StepExplanation
                result={activeResult}
                onClose={() => setShowSteps(false)}
              />
            )}

            {/* Tactile Keypad */}
            <div className="pt-2">
              <Keypad
                onKeyPress={handleKeypadPress}
                onClear={handleClear}
                onBackspace={handleBackspace}
                onCalculate={() => handleCalculate()}
                onMemoryClear={handleMemoryClear}
                onMemoryRecall={handleMemoryRecall}
                onMemoryAdd={handleMemoryAdd}
                onMemorySubtract={handleMemorySubtract}
                onMemoryStore={handleMemoryStore}
                memoryHasValue={memoryValue !== 0}
              />
            </div>
          </div>
        ) : (
          /* TAB 2: "What If?" Scenario Explorer */
          <WhatIfSimulator
            activeResult={activeResult}
            onApplyPrompt={(prompt) => {
              setInput(prompt);
              setActiveTab('calculator');
              handleCalculate(prompt);
            }}
            onBackToCalculator={() => setActiveTab('calculator')}
          />
        )}
      </main>

      {/* Footnote with Privacy & Accuracy statement */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-950/60 py-4 px-4 text-center text-xs text-slate-400">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            CalcGenius &bull; Built with deterministic mathematical precision &amp; AI reasoning.
          </p>
          <p className="text-[11px] text-slate-400">
            100% Private &bull; History strictly kept in local browser memory &bull; No telemetry
          </p>
        </div>
      </footer>

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectHistoryItem={handleSelectHistoryItem}
        onClearHistory={handleClearHistory}
      />

      {/* Shortcuts Modal */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
    </div>
  );
}
