export type CalculationType =
  | 'arithmetic'
  | 'percentage'
  | 'discount'
  | 'split'
  | 'savings'
  | 'equation'
  | 'currency'
  | 'tax_gst'
  | 'unit_conversion'
  | 'scientific'
  | 'general';

export interface CalculationStep {
  title: string;
  explanation: string;
  math: string;
}

export interface SmartAction {
  id: string;
  label: string;
  prompt: string;
  icon?: string;
}

export interface WhatIfScenario {
  scenarioLabel: string;
  value?: number;
  computedResult: string;
  difference?: string;
  details?: string;
}

export interface WhatIfConfig {
  title: string;
  variableName: string;
  unit?: string;
  baseValue?: number;
  scenarios: WhatIfScenario[];
}

export interface CalculationResult {
  id: string;
  query: string;
  formula: string;
  numericResult: string;
  formattedResult: string;
  calculationType: CalculationType;
  isExact: boolean;
  steps: CalculationStep[];
  simpleExplanation: string;
  smartActions: SmartAction[];
  whatIfConfig?: WhatIfConfig;
  isAmbiguous?: boolean;
  clarificationQuestion?: string;
  engine: 'local' | 'gemini';
  timestamp: number;
}

export interface HistoryItem extends CalculationResult {
  isFavorite?: boolean;
}
