import { CalculationResult } from '../types/calculator';
import { evaluateMathExpression } from './mathEngine';
import { parseNaturalLanguage } from './nlpEngine';

export interface ServerHealth {
  status: string;
  hasAiKey: boolean;
  engine: string;
}

export async function checkServerHealth(): Promise<ServerHealth> {
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // server not reachable or offline
  }
  return {
    status: 'offline',
    hasAiKey: false,
    engine: 'local-deterministic',
  };
}

export async function processCalculation(
  input: string,
  currentResult?: string
): Promise<CalculationResult> {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Please enter a mathematical expression or question');
  }

  // 1. First, check if our high-precision deterministic local NLP parser matches!
  // This guarantees instantaneous response (<10ms) and zero reliance on network for standard word problems.
  const localNlpResult = parseNaturalLanguage(trimmed);
  if (localNlpResult) {
    return localNlpResult;
  }

  // 2. Check if the query is pure arithmetic or math functions (e.g., "(45 + 15) * 1.18", "sin(pi/4)", "sqrt(144) + 2^5")
  const isDirectMath = /^[\d\s+\-*/^%().,eEπ√!x×÷−=a-zA-Z]+$/.test(trimmed) &&
    !/[a-zA-Z]{4,}/.test(trimmed.replace(/(sqrt|sin|cos|tan|log|ln|pi|deg|rad)/g, ''));

  if (isDirectMath) {
    const directMathRes = evaluateMathExpression(trimmed);
    if (directMathRes.numericResult !== 'Error') {
      return directMathRes;
    }
  }

  // 3. If there is text or complex word problem, query the server-side Gemini API
  try {
    const res = await fetch('/api/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: trimmed,
        currentResult,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && !data.fallbackToLocal) {
        return {
          id: Math.random().toString(36).substring(2, 9),
          query: trimmed,
          formula: data.formula || trimmed,
          numericResult: String(data.numericResult || ''),
          formattedResult: data.formattedResult || String(data.numericResult || ''),
          calculationType: data.calculationType || 'general',
          isExact: Boolean(data.isExact),
          steps: data.steps || [],
          simpleExplanation: data.simpleExplanation || '',
          smartActions: data.smartActions || [],
          whatIfConfig: data.whatIfConfig,
          isAmbiguous: data.isAmbiguous,
          clarificationQuestion: data.clarificationQuestion,
          engine: 'gemini',
          timestamp: Date.now(),
        };
      }
    }
  } catch (err) {
    console.warn('Network call to /api/calculate failed; using local fallback', err);
  }

  // 4. Fallback: try evaluating as mathematical expression or return informative helper
  return evaluateMathExpression(trimmed);
}
