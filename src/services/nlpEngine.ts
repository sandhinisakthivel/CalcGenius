import { CalculationResult, CalculationStep, SmartAction, WhatIfConfig } from '../types/calculator';
import { formatNumber } from './mathEngine';

// Extracts currency symbol if present
export function detectCurrency(text: string): string {
  if (text.includes('₹') || /rupees?|inr/i.test(text)) return '₹';
  if (text.includes('$') || /dollars?|usd/i.test(text)) return '$';
  if (text.includes('€') || /euros?|eur/i.test(text)) return '€';
  if (text.includes('£') || /pounds?|gbp/i.test(text)) return '£';
  if (text.includes('¥') || /yen|cny|jpy/i.test(text)) return '¥';
  return '';
}

// Strip currency symbol for number extraction
function cleanNumStr(str: string): number {
  const cleaned = str.replace(/[₹$€£¥,]/g, '').trim();
  return parseFloat(cleaned);
}

export function parseNaturalLanguage(rawInput: string): CalculationResult | null {
  const text = rawInput.trim();
  const lower = text.toLowerCase();
  const curr = detectCurrency(text);

  // 1. Ambiguity detection: prompts that lack crucial numeric components
  if (/^(\s*what\s+is\s+the\s+discount|\s*calculate\s+discount|\s*discount\s+on\s+product|\s*how\s+much\s+discount)\s*$/i.test(text)) {
    return {
      id: Math.random().toString(36).substring(2, 9),
      query: text,
      formula: 'Discount = Price × Rate',
      numericResult: 'Clarification Needed',
      formattedResult: 'Missing price and discount %',
      calculationType: 'discount',
      isExact: true,
      isAmbiguous: true,
      clarificationQuestion: 'Please provide both the original price and discount percentage. For example: "A product costs ₹5000 with a 20% discount."',
      steps: [
        {
          title: 'Input Ambiguity',
          explanation: 'To calculate a discount, CalcGenius needs: 1) The original price, and 2) The discount percentage.',
          math: 'Final Price = Original Price - (Original Price × Discount Rate)',
        },
      ],
      simpleExplanation: 'I need to know how much the item originally costs and what discount percentage is being offered.',
      smartActions: [
        { id: 'ex-disc', label: 'Try "₹5000 with 20% discount"', prompt: '₹5000 with 20% discount' },
        { id: 'ex-disc-2', label: 'Try "30% off 2500"', prompt: '30% off 2500' },
      ],
      engine: 'local',
      timestamp: Date.now(),
    };
  }

  if (/^(\s*split\s+the\s+bill|\s*split\s+among\s+friends|\s*bill\s+split)\s*$/i.test(text)) {
    return {
      id: Math.random().toString(36).substring(2, 9),
      query: text,
      formula: 'Per Person = (Total Bill + Tip) ÷ People',
      numericResult: 'Clarification Needed',
      formattedResult: 'Missing bill amount and people',
      calculationType: 'split',
      isExact: true,
      isAmbiguous: true,
      clarificationQuestion: 'How much is the total bill and how many people are splitting? For example: "Split ₹3600 among 5 friends and add a 10% tip."',
      steps: [
        {
          title: 'Input Ambiguity',
          explanation: 'To split a bill, we need the total amount and number of people sharing the cost.',
          math: 'Per Person = (Bill + Tip) ÷ People',
        },
      ],
      simpleExplanation: 'Tell me the total bill amount and how many people are splitting it.',
      smartActions: [
        { id: 'ex-split', label: 'Try "Split ₹3600 among 5 friends with 10% tip"', prompt: 'Split ₹3600 among 5 friends and add a 10% tip' },
      ],
      engine: 'local',
      timestamp: Date.now(),
    };
  }

  if (/^(\s*calculate\s+my\s+percentage|\s*what\s+is\s+my\s+percentage|\s*my\s+score\s+percentage)\s*$/i.test(text)) {
    return {
      id: Math.random().toString(36).substring(2, 9),
      query: text,
      formula: 'Percentage = (Score ÷ Total) × 100',
      numericResult: 'Clarification Needed',
      formattedResult: 'Missing score and total marks',
      calculationType: 'percentage',
      isExact: true,
      isAmbiguous: true,
      clarificationQuestion: 'Please provide your marks scored and total marks. For example: "I scored 72 out of 90. Calculate my percentage."',
      steps: [
        {
          title: 'Input Ambiguity',
          explanation: 'Percentage requires both the marks obtained and the maximum total marks.',
          math: 'Percentage = (Score / Total) * 100%',
        },
      ],
      simpleExplanation: 'Share how many marks you scored out of what total.',
      smartActions: [
        { id: 'ex-score', label: 'Try "72 out of 90 percentage"', prompt: 'I scored 72 out of 90. Calculate my percentage.' },
      ],
      engine: 'local',
      timestamp: Date.now(),
    };
  }

  // 2. Linear Equation Solver: e.g. "Solve 2x + 5 = 15", "solve 3x - 9 = 21", "2x + 5 = 15 and explain"
  const eqMatch = text.match(/(?:solve\s+)?([+-]?\s*\d*\.?\d*)\s*([a-zA-Z])\s*([+-]\s*\d+\.?\d*)\s*=\s*([+-]?\s*\d+\.?\d*)/i);
  if (eqMatch) {
    const rawA = eqMatch[1].replace(/\s+/g, '');
    const variable = eqMatch[2];
    const rawB = eqMatch[3].replace(/\s+/g, '');
    const rawC = eqMatch[4].replace(/\s+/g, '');

    let a = 1;
    if (rawA === '' || rawA === '+') a = 1;
    else if (rawA === '-') a = -1;
    else a = parseFloat(rawA);

    const b = parseFloat(rawB);
    const c = parseFloat(rawC);

    if (a !== 0) {
      const cMinusB = c - b;
      const x = cMinusB / a;
      const formattedX = formatNumber(x);
      const isExact = Number.isInteger(x) || Number.isInteger(x * 100);

      const steps: CalculationStep[] = [
        {
          title: 'Step 1: Write down the original equation',
          explanation: `We are given a linear equation in one variable (${variable}).`,
          math: `${a !== 1 ? a : ''}${variable} ${b >= 0 ? '+ ' + b : '- ' + Math.abs(b)} = ${c}`,
        },
        {
          title: `Step 2: Isolate the variable term by ${b >= 0 ? 'subtracting' : 'adding'} ${Math.abs(b)} on both sides`,
          explanation: `To eliminate the constant term on the left, we perform the inverse operation on both sides of the equals sign.`,
          math: `${a !== 1 ? a : ''}${variable} = ${c} ${b >= 0 ? '-' : '+'} ${Math.abs(b)}  ⟹  ${a !== 1 ? a : ''}${variable} = ${cMinusB}`,
        },
        {
          title: `Step 3: Divide both sides by the coefficient ${a}`,
          explanation: `To get ${variable} completely alone, divide both sides by ${a}.`,
          math: `${variable} = ${cMinusB} ÷ ${a}  ⟹  ${variable} = ${formattedX}`,
        },
        {
          title: 'Step 4: Verification (Checking our work)',
          explanation: `Substitute ${variable} = ${formattedX} back into the left side: ${a}(${formattedX}) ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${a * x + b}, which matches the right side ${c}!`,
          math: `LHS = RHS = ${c} (Verified ✓)`,
        },
      ];

      const whatIfScenarios = [-5, -2, 0, 5, 10, 20].map((constDelta) => {
        const newC = c + constDelta;
        const newX = (newC - b) / a;
        return {
          scenarioLabel: `If RHS = ${newC}`,
          value: newC,
          computedResult: `${variable} = ${formatNumber(newX)}`,
          difference: `${formatNumber(newX - x)} change`,
          details: `(${newC} - ${b}) ÷ ${a}`,
        };
      });

      return {
        id: Math.random().toString(36).substring(2, 9),
        query: text,
        formula: `${a}${variable} + ${b} = ${c}`,
        numericResult: String(x),
        formattedResult: `${variable} = ${formattedX}`,
        calculationType: 'equation',
        isExact,
        steps,
        simpleExplanation: `Think of a balance scale: whatever we do to one side (subtracting ${Math.abs(b)} and dividing by ${a}), we do to the other side to keep it balanced, revealing that ${variable} equals ${formattedX}.`,
        smartActions: [
          { id: 'verify', label: `Verify: ${a}(${formattedX}) + ${b}`, prompt: `${a}*(${formattedX}) + ${b}` },
          { id: 'double', label: `What if ${variable} is doubled?`, prompt: `2 * (${formattedX})` },
          { id: 'square', label: `Square of ${variable} (${variable}²)`, prompt: `(${formattedX})^2` },
        ],
        whatIfConfig: {
          title: 'Equation RHS Variation',
          variableName: 'Target RHS Constant',
          unit: '',
          baseValue: c,
          scenarios: whatIfScenarios,
        },
        engine: 'local',
        timestamp: Date.now(),
      };
    }
  }

  // 3. Bill Split with Tip: e.g. "Split ₹3600 among 5 friends and add a 10% tip"
  const splitMatch = text.match(/split\s+([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)\s+(?:among|between|with|for)\s+(\d+)\s*(?:friends|people|persons)?(?:\s*(?:and\s+add|with|plus|\+)?\s*(?:a\s+)?(\d+(?:\.\d+)?)\s*%\s*tip)?/i) ||
    text.match(/([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)\s+split\s+(?:among|between|by)\s+(\d+)(?:\s*(?:with|plus|\+)?\s*(\d+(?:\.\d+)?)\s*%\s*tip)?/i);

  if (splitMatch) {
    const totalBill = cleanNumStr(splitMatch[1]);
    const people = parseInt(splitMatch[2], 10);
    const tipPercent = splitMatch[3] ? parseFloat(splitMatch[3]) : 0;

    if (people > 0 && totalBill >= 0) {
      const tipAmount = (totalBill * tipPercent) / 100;
      const grandTotal = totalBill + tipAmount;
      const perPerson = grandTotal / people;
      const isExact = Number.isInteger(perPerson * 100);

      const steps: CalculationStep[] = [
        {
          title: 'Step 1: Calculate Tip Amount',
          explanation: tipPercent > 0 ? `Calculate ${tipPercent}% of the ${curr}${formatNumber(totalBill)} bill.` : 'No tip was specified.',
          math: tipPercent > 0 ? `${curr}${formatNumber(totalBill)} × (${tipPercent} / 100) = ${curr}${formatNumber(tipAmount)}` : `Tip = ${curr}0`,
        },
        {
          title: 'Step 2: Calculate Grand Total',
          explanation: 'Add the base bill amount and the tip together.',
          math: `${curr}${formatNumber(totalBill)} + ${curr}${formatNumber(tipAmount)} = ${curr}${formatNumber(grandTotal)}`,
        },
        {
          title: 'Step 3: Divide Equally Among Group',
          explanation: `Divide the grand total among ${people} people.`,
          math: `${curr}${formatNumber(grandTotal)} ÷ ${people} = ${curr}${formatNumber(perPerson)} per person`,
        },
      ];

      const tipScenarios = [0, 5, 10, 15, 18, 20].map((tip) => {
        const scTipAmount = (totalBill * tip) / 100;
        const scTotal = totalBill + scTipAmount;
        const scPerPerson = scTotal / people;
        return {
          scenarioLabel: `${tip}% Tip`,
          value: tip,
          computedResult: `${curr}${formatNumber(scPerPerson)} / person`,
          difference: `${curr}${formatNumber(scTotal)} total`,
          details: `Tip: ${curr}${formatNumber(scTipAmount)}`,
        };
      });

      return {
        id: Math.random().toString(36).substring(2, 9),
        query: text,
        formula: `(${curr}${totalBill} + ${tipPercent}%) ÷ ${people}`,
        numericResult: String(perPerson),
        formattedResult: `${curr}${formatNumber(perPerson)} / person`,
        calculationType: 'split',
        isExact,
        steps,
        simpleExplanation: `The total bill is ${curr}${formatNumber(totalBill)}. Adding a ${tipPercent}% tip (${curr}${formatNumber(tipAmount)}) makes the total ${curr}${formatNumber(grandTotal)}. When split equally between ${people} friends, everyone pays ${curr}${formatNumber(perPerson)}.`,
        smartActions: [
          { id: 'round-up', label: `Round to nearest ${curr}10: ${curr}${Math.ceil(perPerson / 10) * 10}`, prompt: `Round ${perPerson} to nearest 10` },
          { id: 'tip-15', label: `What if 15% tip instead?`, prompt: `Split ${curr}${totalBill} among ${people} friends and add a 15% tip` },
          { id: 'split-more', label: `What if 1 more person joins (${people + 1} people)?`, prompt: `Split ${curr}${totalBill} among ${people + 1} friends and add a ${tipPercent}% tip` },
        ],
        whatIfConfig: {
          title: 'Tip Comparison for Split Bill',
          variableName: 'Tip Percentage',
          unit: '%',
          baseValue: tipPercent,
          scenarios: tipScenarios,
        },
        engine: 'local',
        timestamp: Date.now(),
      };
    }
  }

  // 4. Product Discount: e.g. "A product costs ₹5000 with a 20% discount. What is the final price?", "20% off 5000", "5000 with 20% discount"
  const discountMatch = text.match(/(?:product\s+costs?|price\s+is|costs?|item\s+is)?\s*([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)\s*(?:with|at|having)?\s*(?:a\s+)?(\d+(?:\.\d+)?)\s*%\s*(?:discount|off)/i) ||
    text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:discount|off)\s*(?:on|of|for)?\s*([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)/i);

  if (discountMatch) {
    let originalPrice = 0;
    let discountPercent = 0;

    // Check which group matched price and percent
    if (text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:discount|off)\s*(?:on|of|for)?\s*([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)/i)) {
      discountPercent = parseFloat(discountMatch[1]);
      originalPrice = cleanNumStr(discountMatch[2]);
    } else {
      originalPrice = cleanNumStr(discountMatch[1]);
      discountPercent = parseFloat(discountMatch[2]);
    }

    if (originalPrice > 0 && discountPercent >= 0) {
      const discountAmount = (originalPrice * discountPercent) / 100;
      const finalPrice = originalPrice - discountAmount;
      const isExact = Number.isInteger(finalPrice * 100);

      const steps: CalculationStep[] = [
        {
          title: 'Step 1: Identify Original Price & Discount Rate',
          explanation: `Original Price = ${curr}${formatNumber(originalPrice)}, Discount Rate = ${discountPercent}%.`,
          math: `Base = ${curr}${formatNumber(originalPrice)}, Rate = ${discountPercent}% = ${discountPercent / 100}`,
        },
        {
          title: 'Step 2: Calculate Amount Saved (Discount)',
          explanation: `Multiply original price by discount rate.`,
          math: `Savings = ${curr}${formatNumber(originalPrice)} × ${discountPercent / 100} = ${curr}${formatNumber(discountAmount)}`,
        },
        {
          title: 'Step 3: Calculate Final Payable Price',
          explanation: `Subtract discount savings from original price.`,
          math: `Final Price = ${curr}${formatNumber(originalPrice)} - ${curr}${formatNumber(discountAmount)} = ${curr}${formatNumber(finalPrice)}`,
        },
      ];

      const discountScenarios = [10, 15, 20, 25, 30, 40, 50].map((rate) => {
        const saved = (originalPrice * rate) / 100;
        const finalP = originalPrice - saved;
        return {
          scenarioLabel: `${rate}% Off`,
          value: rate,
          computedResult: `${curr}${formatNumber(finalP)}`,
          difference: `Save ${curr}${formatNumber(saved)}`,
          details: `${curr}${formatNumber(originalPrice)} - ${curr}${formatNumber(saved)}`,
        };
      });

      return {
        id: Math.random().toString(36).substring(2, 9),
        query: text,
        formula: `${curr}${originalPrice} - (${discountPercent}% of ${curr}${originalPrice})`,
        numericResult: String(finalPrice),
        formattedResult: `${curr}${formatNumber(finalPrice)} (Save ${curr}${formatNumber(discountAmount)})`,
        calculationType: 'discount',
        isExact,
        steps,
        simpleExplanation: `You save ${curr}${formatNumber(discountAmount)} off the original ${curr}${formatNumber(originalPrice)} price. You only need to pay ${curr}${formatNumber(finalPrice)}.`,
        smartActions: [
          { id: 'add-tax', label: `Add 18% GST to ${curr}${formatNumber(finalPrice)}`, prompt: `${finalPrice} + 18% GST` },
          { id: 'split-2', label: `Split ${curr}${formatNumber(finalPrice)} between 2`, prompt: `Split ${finalPrice} among 2 friends` },
          { id: 'more-disc', label: `Apply extra 5% coupon`, prompt: `${finalPrice} with 5% discount` },
        ],
        whatIfConfig: {
          title: 'Discount Comparison Table',
          variableName: 'Discount %',
          unit: '%',
          baseValue: discountPercent,
          scenarios: discountScenarios,
        },
        engine: 'local',
        timestamp: Date.now(),
      };
    }
  }

  // 5. Score / Exam Percentage: e.g. "I scored 72 out of 90. Calculate my percentage.", "72 out of 90", "marks 72/90"
  const scoreMatch = text.match(/(?:scored|got|marks?)?\s*(\d+(?:\.\d+)?)\s*(?:out\s+of|\/)\s*(\d+(?:\.\d+)?)/i);
  if (scoreMatch) {
    const scored = parseFloat(scoreMatch[1]);
    const total = parseFloat(scoreMatch[2]);

    if (total > 0 && scored >= 0) {
      const percentage = (scored / total) * 100;
      const formattedPct = formatNumber(percentage, 2);
      const isExact = Number.isInteger(percentage) || Number.isInteger(percentage * 100);

      const steps: CalculationStep[] = [
        {
          title: 'Step 1: Set up the Fraction',
          explanation: 'Divide the obtained score by the total maximum possible marks.',
          math: `Fraction = ${scored} / ${total}`,
        },
        {
          title: 'Step 2: Convert to Decimal',
          explanation: 'Perform the division.',
          math: `${scored} ÷ ${total} = ${formatNumber(scored / total, 6)}`,
        },
        {
          title: 'Step 3: Multiply by 100 for Percentage',
          explanation: 'Scale by 100 to express as a percentage per hundred.',
          math: `(${scored} ÷ ${total}) × 100% = ${formattedPct}%`,
        },
      ];

      // Targets: what score would be needed to get 80%, 85%, 90%, 95%?
      const targetScenarios = [75, 80, 85, 90, 95].map((targetPct) => {
        const requiredScore = (targetPct * total) / 100;
        const diffMarks = requiredScore - scored;
        return {
          scenarioLabel: `Target ${targetPct}%`,
          value: targetPct,
          computedResult: `${formatNumber(requiredScore, 1)} marks needed`,
          difference: diffMarks === 0 ? 'Current Score' : (diffMarks > 0 ? `+${formatNumber(diffMarks, 1)} marks needed` : `${formatNumber(Math.abs(diffMarks), 1)} above target`),
          details: `(${targetPct}% of ${total})`,
        };
      });

      return {
        id: Math.random().toString(36).substring(2, 9),
        query: text,
        formula: `(${scored} ÷ ${total}) × 100%`,
        numericResult: String(percentage),
        formattedResult: `${formattedPct}%`,
        calculationType: 'percentage',
        isExact,
        steps,
        simpleExplanation: `Scoring ${scored} out of ${total} means you answered ${formattedPct}% of the test correctly. You missed ${total - scored} marks.`,
        smartActions: [
          { id: 'target-90', label: 'Marks needed for 90%', prompt: `What marks are 90% of ${total}?` },
          { id: 'missed', label: `What percentage was lost?`, prompt: `100 - ${percentage}` },
          { id: 'gpa', label: `4.0 GPA scale conversion`, prompt: `(${percentage} / 100) * 4` },
        ],
        whatIfConfig: {
          title: 'Target Percentage Goal Tracker',
          variableName: 'Target %',
          unit: '%',
          baseValue: Math.round(percentage),
          scenarios: targetScenarios,
        },
        engine: 'local',
        timestamp: Date.now(),
      };
    }
  }

  // 6. Savings Over Time: e.g. "If I save ₹2000 every month for 3 years, how much will I save?", "save 2000 a month for 3 years"
  const savingsMatch = text.match(/save\s+([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)\s*(?:every|each|a|per)?\s*(?:month|mo)\s*(?:for)?\s*(\d+(?:\.\d+)?)\s*(?:years?|yrs?)/i) ||
    text.match(/save\s+([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)\s*(?:every|each|a|per)?\s*(?:month|mo)\s*(?:for)?\s*(\d+)\s*(?:months?|mos?)/i);

  if (savingsMatch) {
    const monthlyAmount = cleanNumStr(savingsMatch[1]);
    const isYearUnit = /years?|yrs?/i.test(text);
    const durationCount = parseFloat(savingsMatch[2]);
    const totalMonths = isYearUnit ? durationCount * 12 : durationCount;
    const years = totalMonths / 12;

    if (monthlyAmount > 0 && totalMonths > 0) {
      const totalSaved = monthlyAmount * totalMonths;
      const isExact = true;

      const steps: CalculationStep[] = [
        {
          title: 'Step 1: Calculate Total Months',
          explanation: isYearUnit ? `${years} years = ${years} × 12 months = ${totalMonths} months.` : `${totalMonths} months.`,
          math: `Months = ${totalMonths}`,
        },
        {
          title: 'Step 2: Multiply Monthly Savings by Duration',
          explanation: `Multiply the monthly contribution (${curr}${formatNumber(monthlyAmount)}) by the total number of months (${totalMonths}).`,
          math: `${curr}${formatNumber(monthlyAmount)} × ${totalMonths} = ${curr}${formatNumber(totalSaved)}`,
        },
        {
          title: 'Step 3: Annual Breakdown',
          explanation: `You are setting aside ${curr}${formatNumber(monthlyAmount * 12)} each year.`,
          math: `Per Year = ${curr}${formatNumber(monthlyAmount * 12)}`,
        },
      ];

      // Comparison across 1, 2, 3, 5, 10 years
      const yearsScenarios = [1, 2, 3, 5, 10].map((y) => {
        const m = y * 12;
        const total = monthlyAmount * m;
        // Also show modest 6% compound interest return for comparison
        const r = 0.06 / 12;
        const futureVal = monthlyAmount * ((Math.pow(1 + r, m) - 1) / r);
        return {
          scenarioLabel: `${y} Year${y > 1 ? 's' : ''}`,
          value: y,
          computedResult: `${curr}${formatNumber(total)}`,
          difference: `At 6% APY: ${curr}${formatNumber(Math.round(futureVal))}`,
          details: `${curr}${formatNumber(monthlyAmount)} × ${m} mos`,
        };
      });

      return {
        id: Math.random().toString(36).substring(2, 9),
        query: text,
        formula: `${curr}${monthlyAmount} × ${totalMonths} months`,
        numericResult: String(totalSaved),
        formattedResult: `${curr}${formatNumber(totalSaved)}`,
        calculationType: 'savings',
        isExact,
        steps,
        simpleExplanation: `By putting away ${curr}${formatNumber(monthlyAmount)} every month without fail for ${years} year${years > 1 ? 's' : ''} (${totalMonths} months), you will accumulate a total principal of ${curr}${formatNumber(totalSaved)}.`,
        smartActions: [
          { id: 'sip-interest', label: `What if 7% investment return?`, prompt: `SIP ${monthlyAmount} per month for ${years} years at 7% return` },
          { id: 'save-more', label: `What if I save ${curr}${formatNumber(monthlyAmount * 1.5)}/mo?`, prompt: `If I save ${curr}${monthlyAmount * 1.5} every month for ${years} years` },
          { id: 'daily-equiv', label: `Daily equivalent cost`, prompt: `${monthlyAmount} / 30` },
        ],
        whatIfConfig: {
          title: 'Savings Horizon Growth Comparison',
          variableName: 'Years Saved',
          unit: 'yrs',
          baseValue: years,
          scenarios: yearsScenarios,
        },
        engine: 'local',
        timestamp: Date.now(),
      };
    }
  }

  // 7. General Percentage: "What is 18% of 2450?", "18% of 2450", "find 25% of 800"
  const pctMatch = text.match(/(?:what\s+is|calculate|find)?\s*(\d+(?:\.\d+)?)\s*%\s*(?:of)\s*([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)/i);
  if (pctMatch) {
    const percent = parseFloat(pctMatch[1]);
    const baseNum = cleanNumStr(pctMatch[2]);

    if (!isNaN(percent) && !isNaN(baseNum)) {
      const result = (percent / 100) * baseNum;
      const isExact = Number.isInteger(result) || Number.isInteger(result * 100);
      const formattedResult = `${curr}${formatNumber(result)}`;

      const steps: CalculationStep[] = [
        {
          title: 'Step 1: Convert Percentage to Fraction / Decimal',
          explanation: `${percent}% means ${percent} per 100.`,
          math: `${percent}% = ${percent} / 100 = ${percent / 100}`,
        },
        {
          title: 'Step 2: Multiply by the Base Number',
          explanation: `Multiply the decimal rate by the base value ${curr}${formatNumber(baseNum)}.`,
          math: `${percent / 100} × ${curr}${formatNumber(baseNum)} = ${formattedResult}`,
        },
      ];

      const pctScenarios = [5, 10, 15, 18, 20, 25, 50].map((p) => {
        const val = (p / 100) * baseNum;
        return {
          scenarioLabel: `${p}%`,
          value: p,
          computedResult: `${curr}${formatNumber(val)}`,
          difference: `${formatNumber(val - result)} diff`,
          details: `${p}% of ${formatNumber(baseNum)}`,
        };
      });

      return {
        id: Math.random().toString(36).substring(2, 9),
        query: text,
        formula: `${percent}% × ${curr}${baseNum}`,
        numericResult: String(result),
        formattedResult,
        calculationType: 'percentage',
        isExact,
        steps,
        simpleExplanation: `${percent}% of ${curr}${formatNumber(baseNum)} is ${formattedResult}. If you cut ${curr}${formatNumber(baseNum)} into 100 equal parts, 18 of those parts would equal ${formattedResult}.`,
        smartActions: [
          { id: 'add-pct', label: `Add to base: ${curr}${formatNumber(baseNum + result)}`, prompt: `${baseNum} + ${result}` },
          { id: 'sub-pct', label: `Subtract from base: ${curr}${formatNumber(baseNum - result)}`, prompt: `${baseNum} - ${result}` },
          { id: 'double-pct', label: `Double percentage (${percent * 2}%)`, prompt: `${percent * 2}% of ${baseNum}` },
        ],
        whatIfConfig: {
          title: 'Percentage Comparison',
          variableName: 'Percentage',
          unit: '%',
          baseValue: percent,
          scenarios: pctScenarios,
        },
        engine: 'local',
        timestamp: Date.now(),
      };
    }
  }

  // 8. Tax / GST: e.g. "₹45000 with 18% GST", "5000 + 18% tax"
  const taxMatch = text.match(/([₹$€£¥]?\s*[\d,]+(?:\.\d+)?)\s*(?:\+|with|and|plus)\s*(\d+(?:\.\d+)?)\s*%\s*(?:gst|tax|vat)/i);
  if (taxMatch) {
    const base = cleanNumStr(taxMatch[1]);
    const taxRate = parseFloat(taxMatch[2]);

    if (base > 0 && taxRate >= 0) {
      const taxAmount = (base * taxRate) / 100;
      const total = base + taxAmount;
      const isExact = Number.isInteger(total * 100);

      const steps: CalculationStep[] = [
        {
          title: 'Step 1: Calculate Tax Amount',
          explanation: `Calculate ${taxRate}% on base value ${curr}${formatNumber(base)}.`,
          math: `${curr}${formatNumber(base)} × (${taxRate} / 100) = ${curr}${formatNumber(taxAmount)}`,
        },
        {
          title: 'Step 2: Add Tax to Base Price',
          explanation: 'Add base price and tax together to get total invoice amount.',
          math: `${curr}${formatNumber(base)} + ${curr}${formatNumber(taxAmount)} = ${curr}${formatNumber(total)}`,
        },
      ];

      return {
        id: Math.random().toString(36).substring(2, 9),
        query: text,
        formula: `${curr}${base} + (${taxRate}% GST)`,
        numericResult: String(total),
        formattedResult: `${curr}${formatNumber(total)} (Tax: ${curr}${formatNumber(taxAmount)})`,
        calculationType: 'tax_gst',
        isExact,
        steps,
        simpleExplanation: `The base price is ${curr}${formatNumber(base)}. With ${taxRate}% GST (${curr}${formatNumber(taxAmount)}), the final bill amount is ${curr}${formatNumber(total)}.`,
        smartActions: [
          { id: 'reverse-tax', label: 'Extract base from total', prompt: `${total} / 1.${taxRate}` },
          { id: 'split-total', label: 'Split total between 2', prompt: `Split ${total} between 2` },
        ],
        engine: 'local',
        timestamp: Date.now(),
      };
    }
  }

  return null;
}
