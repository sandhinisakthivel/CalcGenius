import * as math from 'mathjs';
import { CalculationResult, CalculationStep, SmartAction } from '../types/calculator';

// Format numbers nicely, avoiding floating-point precision weirdness like 0.1 + 0.2 = 0.30000000000000004
export function formatNumber(num: number, maxDecimals = 8): string {
  if (isNaN(num)) return 'NaN';
  if (!isFinite(num)) return num > 0 ? 'Infinity' : '-Infinity';

  // Fix precision
  const rounded = Number(Math.round(Number(num + 'e' + maxDecimals)) + 'e-' + maxDecimals);
  // If integer or small decimals
  if (Math.abs(rounded) >= 1e12 || (Math.abs(rounded) < 1e-6 && rounded !== 0)) {
    return rounded.toExponential(4);
  }
  return rounded.toLocaleString('en-US', {
    maximumFractionDigits: maxDecimals,
    useGrouping: true,
  });
}

// Clean sanitized expression
export function sanitizeExpression(expr: string): string {
  let cleaned = expr
    .trim()
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/√\s*([0-9.]+)/g, 'sqrt($1)')
    .replace(/√\s*\(([^)]+)\)/g, 'sqrt($1)');

  // Fix implicit multiplication like 2(3) -> 2*(3) or (2)(3) -> (2)*(3)
  cleaned = cleaned.replace(/(\d)\s*\(/g, '$1*(');
  cleaned = cleaned.replace(/\)\s*(\d)/g, ')*$1');
  cleaned = cleaned.replace(/\)\s*\(/g, ')*(');

  return cleaned;
}

// Check for division by zero
function checkDivisionByZero(expr: string): boolean {
  return /\/\s*0(?![0-9.])/.test(expr);
}

// Safely evaluate math expression
export function evaluateMathExpression(rawExpr: string): CalculationResult {
  const sanitized = sanitizeExpression(rawExpr);

  if (checkDivisionByZero(sanitized)) {
    return {
      id: Math.random().toString(36).substring(2, 9),
      query: rawExpr,
      formula: rawExpr,
      numericResult: 'Undefined',
      formattedResult: 'Cannot divide by zero',
      calculationType: 'arithmetic',
      isExact: true,
      steps: [
        {
          title: 'Division by Zero Detected',
          explanation: 'In mathematics, division by zero is undefined because no number multiplied by 0 can equal a non-zero dividend.',
          math: `${rawExpr} = Undefined`,
        },
      ],
      simpleExplanation: 'Imagine sharing 10 apples among 0 people — the question makes no sense because there is nobody to receive anything!',
      smartActions: [
        { id: 'fix-div', label: 'Divide by 1 instead', prompt: rawExpr.replace(/\/0/, '/1') },
        { id: 'clear', label: 'Clear Expression', prompt: '' },
      ],
      engine: 'local',
      timestamp: Date.now(),
    };
  }

  try {
    const compiled = math.compile(sanitized);
    const evaluated = compiled.evaluate();

    let numVal: number;
    let isExact = true;
    let formattedResult = '';

    if (typeof evaluated === 'number') {
      numVal = evaluated;
      isExact = Number.isInteger(numVal) || sanitized.indexOf('/') === -1 || Number.isInteger(numVal * 100);
      formattedResult = formatNumber(numVal);
    } else if (typeof evaluated === 'object' && evaluated !== null && 'entries' in evaluated) {
      formattedResult = String(evaluated);
      numVal = 0;
    } else if (typeof evaluated === 'boolean') {
      formattedResult = evaluated ? 'True' : 'False';
      numVal = evaluated ? 1 : 0;
    } else {
      numVal = Number(evaluated);
      formattedResult = String(evaluated);
    }

    const steps: CalculationStep[] = [];
    steps.push({
      title: 'Expression Interpretation',
      explanation: 'Parsed according to standard mathematical order of operations (PEMDAS / BODMAS).',
      math: rawExpr,
    });

    if (sanitized.includes('(')) {
      steps.push({
        title: 'Evaluate Parentheses First',
        explanation: 'Expressions inside brackets take highest priority.',
        math: sanitized,
      });
    }

    if (sanitized.includes('^') || sanitized.includes('sqrt')) {
      steps.push({
        title: 'Powers & Roots',
        explanation: 'Calculated exponents and radicals next.',
        math: sanitized,
      });
    }

    if (sanitized.includes('*') || sanitized.includes('/')) {
      steps.push({
        title: 'Multiplication & Division',
        explanation: 'Evaluated from left to right.',
        math: `Result = ${formattedResult}`,
      });
    }

    steps.push({
      title: 'Final Calculation',
      explanation: isExact ? 'This is an exact mathematical value.' : 'Rounded for standard display precision.',
      math: `${rawExpr} = ${formattedResult}`,
    });

    // Generate context-aware smart actions
    const smartActions: SmartAction[] = [];
    if (!isNaN(numVal) && isFinite(numVal)) {
      smartActions.push({
        id: 'pct-10',
        label: `10% of ${formattedResult}`,
        prompt: `10% of ${numVal}`,
      });
      smartActions.push({
        id: 'split-2',
        label: `Split ${formattedResult} by 2`,
        prompt: `Split ${numVal} among 2 friends`,
      });
      smartActions.push({
        id: 'gst-18',
        label: `Add 18% GST to ${formattedResult}`,
        prompt: `${numVal} + 18% GST`,
      });
      smartActions.push({
        id: 'sqrt-res',
        label: `Square Root (√${formattedResult})`,
        prompt: `sqrt(${numVal})`,
      });
    }

    return {
      id: Math.random().toString(36).substring(2, 9),
      query: rawExpr,
      formula: rawExpr,
      numericResult: String(numVal),
      formattedResult,
      calculationType: 'arithmetic',
      isExact,
      steps,
      simpleExplanation: `Calculated ${rawExpr} to get ${formattedResult}.`,
      smartActions,
      whatIfConfig: generateWhatIfForNumber(numVal),
      engine: 'local',
      timestamp: Date.now(),
    };
  } catch (err: any) {
    return {
      id: Math.random().toString(36).substring(2, 9),
      query: rawExpr,
      formula: rawExpr,
      numericResult: 'Error',
      formattedResult: 'Invalid expression',
      calculationType: 'arithmetic',
      isExact: false,
      steps: [
        {
          title: 'Syntax Error in Expression',
          explanation: err?.message || 'The expression could not be evaluated. Please check brackets, operators, or syntax.',
          math: rawExpr,
        },
      ],
      simpleExplanation: 'Double check that all brackets match and operators like +, -, *, / have numbers on both sides.',
      smartActions: [
        { id: 'clear', label: 'Clear and start fresh', prompt: '' },
      ],
      engine: 'local',
      timestamp: Date.now(),
    };
  }
}

// Generate What-If comparison scenarios for any numerical value
export function generateWhatIfForNumber(val: number) {
  if (isNaN(val) || !isFinite(val) || val === 0) return undefined;

  const multipliers = [
    { label: '-20% (-0.2x)', factor: 0.8 },
    { label: '-10% (-0.1x)', factor: 0.9 },
    { label: 'Current Base (1x)', factor: 1.0 },
    { label: '+10% (+0.1x)', factor: 1.1 },
    { label: '+20% (+0.2x)', factor: 1.2 },
    { label: '+50% (+0.5x)', factor: 1.5 },
    { label: 'Double (2x)', factor: 2.0 },
  ];

  return {
    title: 'Percentage Variance What-If',
    variableName: 'Variation',
    unit: '%',
    baseValue: val,
    scenarios: multipliers.map((m) => {
      const res = val * m.factor;
      const diff = res - val;
      return {
        scenarioLabel: m.label,
        value: Math.round((m.factor - 1) * 100),
        computedResult: formatNumber(res),
        difference: diff === 0 ? 'Base' : (diff > 0 ? `+${formatNumber(diff)}` : formatNumber(diff)),
        details: `${formatNumber(val)} × ${m.factor}`,
      };
    }),
  };
}
