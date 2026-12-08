import React, { useState, useEffect } from 'react';
import { Sparkles, Sliders, ArrowRight, DollarSign, PiggyBank, Users, GraduationCap, BarChart3, RefreshCw } from 'lucide-react';
import { CalculationResult, WhatIfConfig } from '../types/calculator';
import { formatNumber } from '../services/mathEngine';
import { playKeyClick } from '../services/audioService';

interface WhatIfSimulatorProps {
  activeResult: CalculationResult | null;
  onApplyPrompt: (prompt: string) => void;
  onBackToCalculator: () => void;
}

type SimulatorTab = 'custom' | 'discount' | 'savings' | 'split' | 'grade';

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({
  activeResult,
  onApplyPrompt,
  onBackToCalculator,
}) => {
  const [activeTab, setActiveTab] = useState<SimulatorTab>(
    activeResult?.whatIfConfig ? 'custom' : 'discount'
  );

  // Discount Simulator States
  const [discountBasePrice, setDiscountBasePrice] = useState<number>(5000);
  const [discountSlider, setDiscountSlider] = useState<number>(20);

  // Savings Simulator States
  const [monthlySavings, setMonthlySavings] = useState<number>(2000);
  const [savingsYears, setSavingsYears] = useState<number>(3);
  const [expectedReturn, setExpectedReturn] = useState<number>(7); // % per year

  // Bill Split Simulator States
  const [splitBillAmount, setSplitBillAmount] = useState<number>(3600);
  const [splitPeople, setSplitPeople] = useState<number>(5);
  const [splitTip, setSplitTip] = useState<number>(10);

  // Grade Target Simulator States
  const [currentScore, setCurrentScore] = useState<number>(72);
  const [totalMarks, setTotalMarks] = useState<number>(90);
  const [targetPercentage, setTargetPercentage] = useState<number>(85);

  // Currency detector
  const currency = activeResult?.formattedResult?.includes('₹')
    ? '₹'
    : activeResult?.formattedResult?.includes('$')
    ? '$'
    : activeResult?.formattedResult?.includes('€')
    ? '€'
    : '₹';

  useEffect(() => {
    if (activeResult?.whatIfConfig) {
      setActiveTab('custom');
    }
  }, [activeResult]);

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      {/* Title & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-emerald-900/40 via-slate-900 to-indigo-900/40 border border-emerald-500/30 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/10">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <span>&ldquo;What If?&rdquo; Decision Simulator</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Live Compare
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Tweak numbers, test alternate scenarios, and see real-time comparisons.
            </p>
          </div>
        </div>

        <button
          onClick={onBackToCalculator}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold transition-colors"
        >
          Return to Keypad
        </button>
      </div>

      {/* Simulator Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-medium">
        {activeResult?.whatIfConfig && (
          <button
            onClick={() => {
              playKeyClick('action');
              setActiveTab('custom');
            }}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shrink-0 border ${
              activeTab === 'custom'
                ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
                : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Active Calculation</span>
          </button>
        )}

        <button
          onClick={() => {
            playKeyClick('action');
            setActiveTab('discount');
          }}
          className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shrink-0 border ${
            activeTab === 'discount'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
              : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border-slate-800'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          <span>Discount Explorer</span>
        </button>

        <button
          onClick={() => {
            playKeyClick('action');
            setActiveTab('savings');
          }}
          className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shrink-0 border ${
            activeTab === 'savings'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
              : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border-slate-800'
          }`}
        >
          <PiggyBank className="w-3.5 h-3.5" />
          <span>Savings & Growth</span>
        </button>

        <button
          onClick={() => {
            playKeyClick('action');
            setActiveTab('split');
          }}
          className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shrink-0 border ${
            activeTab === 'split'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
              : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border-slate-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Bill & Tip Split</span>
        </button>

        <button
          onClick={() => {
            playKeyClick('action');
            setActiveTab('grade');
          }}
          className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 shrink-0 border ${
            activeTab === 'grade'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-600/20'
              : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border-slate-800'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Grade & Targets</span>
        </button>
      </div>

      {/* TAB 1: Custom active result What-If */}
      {activeTab === 'custom' && activeResult?.whatIfConfig && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span>{activeResult.whatIfConfig.title}</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Base: {activeResult.formattedResult}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
                  <th className="py-2.5 px-3">Scenario</th>
                  <th className="py-2.5 px-3">Outcome</th>
                  <th className="py-2.5 px-3">Variance / Details</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {activeResult.whatIfConfig.scenarios.map((sc, i) => (
                  <tr key={i} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 text-slate-200 font-semibold font-sans">
                      {sc.scenarioLabel}
                    </td>
                    <td className="py-3 px-3 text-emerald-400 font-bold">
                      {sc.computedResult}
                    </td>
                    <td className="py-3 px-3 text-slate-400 font-sans text-xs">
                      {sc.difference || sc.details || '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-sans">
                      <button
                        onClick={() => {
                          playKeyClick('action');
                          onApplyPrompt(sc.computedResult);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-all text-xs"
                      >
                        Use
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Discount Comparator */}
      {activeTab === 'discount' && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Input Controls */}
            <div className="space-y-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <label className="block text-xs font-semibold text-slate-300">
                Original Product Price ({currency})
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  value={discountBasePrice}
                  onChange={(e) => setDiscountBasePrice(Math.max(1, parseFloat(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-mono text-base focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-400">Discount Slider:</span>
                  <span className="text-emerald-400 font-bold font-mono">{discountSlider}% OFF</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="80"
                  step="5"
                  value={discountSlider}
                  onChange={(e) => setDiscountSlider(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Instant calculation summary */}
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-300">You Save:</span>
                  <span className="text-emerald-300 font-mono font-bold">
                    {currency}{formatNumber((discountBasePrice * discountSlider) / 100)}
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-1 border-t border-emerald-500/20">
                  <span className="font-semibold text-slate-200">Final Price:</span>
                  <span className="text-emerald-400 font-mono font-extrabold">
                    {currency}{formatNumber(discountBasePrice - (discountBasePrice * discountSlider) / 100)}
                  </span>
                </div>
              </div>
            </div>

            {/* Comparison Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Side-by-Side Discount Comparison</span>
              </h4>
              <div className="space-y-2">
                {[10, 15, 20, 25, 30, 40, 50].map((rate) => {
                  const saved = (discountBasePrice * rate) / 100;
                  const finalP = discountBasePrice - saved;
                  const isCurrent = rate === discountSlider;
                  return (
                    <div
                      key={rate}
                      className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                        isCurrent
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold w-12 text-slate-200">{rate}% off</span>
                        <span className="text-slate-400 text-[11px]">Save {currency}{formatNumber(saved)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-emerald-400">
                          {currency}{formatNumber(finalP)}
                        </span>
                        <button
                          onClick={() => {
                            playKeyClick('action');
                            onApplyPrompt(`A product costs ${currency}${discountBasePrice} with a ${rate}% discount. What is the final price?`);
                          }}
                          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition-colors text-[11px]"
                        >
                          Solve
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Monthly Savings & Compound Wealth Growth */}
      {activeTab === 'savings' && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Controls */}
            <div className="space-y-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Monthly Savings Amount ({currency})
                </label>
                <input
                  type="number"
                  min="100"
                  step="500"
                  value={monthlySavings}
                  onChange={(e) => setMonthlySavings(Math.max(1, parseFloat(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-mono text-base focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-400">Time Horizon:</span>
                  <span className="text-emerald-400 font-bold font-mono">{savingsYears} Years ({savingsYears * 12} Months)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  step="1"
                  value={savingsYears}
                  onChange={(e) => setSavingsYears(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-400">Investment Return Rate (p.a.):</span>
                  <span className="text-indigo-400 font-bold font-mono">{expectedReturn}% APY</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="0.5"
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Comparison Cards */}
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                <span className="text-xs text-slate-400">Pure Principal Accumulated (Cash)</span>
                <p className="text-2xl font-mono font-bold text-slate-200">
                  {currency}{formatNumber(monthlySavings * savingsYears * 12)}
                </p>
                <p className="text-xs text-slate-500">
                  {currency}{formatNumber(monthlySavings)}/mo × {savingsYears * 12} months without interest
                </p>
              </div>

              <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-950/40 to-slate-950 border border-emerald-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-300 font-semibold">With {expectedReturn}% Compound Return</span>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">
                    SIP Compound
                  </span>
                </div>
                {(() => {
                  const m = savingsYears * 12;
                  const r = (expectedReturn / 100) / 12;
                  const futureVal = r > 0 ? monthlySavings * ((Math.pow(1 + r, m) - 1) / r) * (1 + r) : monthlySavings * m;
                  const totalInvested = monthlySavings * m;
                  const wealthGain = futureVal - totalInvested;
                  return (
                    <div>
                      <p className="text-3xl font-mono font-extrabold text-emerald-400">
                        {currency}{formatNumber(Math.round(futureVal))}
                      </p>
                      <p className="text-xs text-emerald-300/80 mt-1">
                        Wealth Gained from Compounding: <span className="font-bold">+{currency}{formatNumber(Math.round(wealthGain))}</span>
                      </p>
                    </div>
                  );
                })()}
              </div>

              <button
                onClick={() => {
                  playKeyClick('action');
                  onApplyPrompt(`If I save ${currency}${monthlySavings} every month for ${savingsYears} years, how much will I save?`);
                }}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20"
              >
                <span>Calculate Detailed Breakdown in Main View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Bill Split & Tip Explorer */}
      {activeTab === 'split' && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Total Bill Amount ({currency})
                </label>
                <input
                  type="number"
                  min="1"
                  value={splitBillAmount}
                  onChange={(e) => setSplitBillAmount(Math.max(1, parseFloat(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-mono text-base focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-400">Number of Friends:</span>
                  <span className="text-emerald-400 font-bold font-mono">{splitPeople} People</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="12"
                  step="1"
                  value={splitPeople}
                  onChange={(e) => setSplitPeople(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-400">Tip Percentage:</span>
                  <span className="text-amber-400 font-bold font-mono">{splitTip}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25"
                  step="2.5"
                  value={splitTip}
                  onChange={(e) => setSplitTip(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Comparison across group sizes */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                <span>Per-Person Share across Group Sizes (at {splitTip}% Tip)</span>
              </h4>
              <div className="space-y-1.5">
                {[2, 3, 4, 5, 6, 8].map((ppl) => {
                  const tipAmt = (splitBillAmount * splitTip) / 100;
                  const grandTot = splitBillAmount + tipAmt;
                  const perP = grandTot / ppl;
                  const isCurrent = ppl === splitPeople;
                  return (
                    <div
                      key={ppl}
                      className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                        isCurrent
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/40'
                      }`}
                    >
                      <span className="font-semibold">{ppl} People</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {currency}{formatNumber(perP)} / person
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Grade & Target Marks */}
      {activeTab === 'grade' && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Marks Scored
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={currentScore}
                    onChange={(e) => setCurrentScore(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-mono text-base focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Total Marks
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-mono text-base focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-400">Target Percentage:</span>
                  <span className="text-emerald-400 font-bold font-mono">{targetPercentage}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="100"
                  step="1"
                  value={targetPercentage}
                  onChange={(e) => setTargetPercentage(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs">
                <span className="text-slate-400">Current Percentage:</span>
                <p className="text-xl font-mono font-bold text-indigo-300 mt-0.5">
                  {formatNumber((currentScore / totalMarks) * 100, 2)}%
                </p>
              </div>
            </div>

            {/* Target comparison */}
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 to-slate-950 border border-indigo-500/30 space-y-2">
                <span className="text-xs text-indigo-300 font-semibold">Marks Required for {targetPercentage}%</span>
                {(() => {
                  const required = (targetPercentage * totalMarks) / 100;
                  const diff = required - currentScore;
                  return (
                    <div>
                      <p className="text-3xl font-mono font-extrabold text-indigo-400">
                        {formatNumber(required, 1)} Marks
                      </p>
                      <p className="text-xs text-slate-300 mt-1">
                        {diff > 0 ? (
                          <span>You need <strong className="text-amber-400">+{formatNumber(diff, 1)} more marks</strong></span>
                        ) : (
                          <span className="text-emerald-400">You are already above this goal! (+{formatNumber(Math.abs(diff), 1)})</span>
                        )}
                      </p>
                    </div>
                  );
                })()}
              </div>

              <button
                onClick={() => {
                  playKeyClick('action');
                  onApplyPrompt(`I scored ${currentScore} out of ${totalMarks}. Calculate my percentage.`);
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
              >
                <span>Calculate in Main View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
