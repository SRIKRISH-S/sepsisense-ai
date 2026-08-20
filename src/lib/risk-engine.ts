// ============================================================
// SEPSISENSE AI — Risk Engine (Prototype)
// Deterministic trend-based scoring for hackathon demonstration
// Designed for future replacement with validated time-series ML
// ============================================================

import { RiskLevel, RiskContributor, Vitals, TrendDirection, WhatIfResult } from './types';

// Normal ranges for vital parameters
const NORMAL_RANGES = {
  heartRate:    { min: 60, max: 100, unit: 'bpm',   label: 'Heart Rate' },
  systolicBP:   { min: 100, max: 140, unit: 'mmHg', label: 'Systolic BP' },
  diastolicBP:  { min: 60, max: 90, unit: 'mmHg',  label: 'Diastolic BP' },
  spO2:         { min: 95, max: 100, unit: '%',     label: 'SpO₂' },
  temperature:  { min: 36.1, max: 37.8, unit: '°C', label: 'Temperature' },
  lactate:      { min: 0.5, max: 2.0, unit: 'mmol/L', label: 'Lactate' },
  wbc:          { min: 4.0, max: 11.0, unit: '×10³/μL', label: 'WBC' },
};

/**
 * Calculate deviation score for a single parameter.
 * Returns 0 when in normal range, increases with deviation.
 */
function parameterDeviation(value: number, min: number, max: number, invertDirection: boolean = false): number {
  if (value >= min && value <= max) return 0;
  
  const range = max - min;
  let deviation: number;
  
  if (invertDirection) {
    // For parameters where LOW is dangerous (SpO2, BP)
    deviation = value < min ? (min - value) / range : (value - max) / range;
  } else {
    // For parameters where HIGH is dangerous (HR, Temp, Lactate)
    deviation = value > max ? (value - max) / range : (min - value) / range;
  }
  
  return Math.min(deviation, 3.0); // Cap at 3x range deviation
}

/**
 * Calculate trend score from vital history.
 * Detects sustained directional changes over time.
 */
function trendScore(history: number[], isInverseParam: boolean = false): { score: number; direction: TrendDirection } {
  if (history.length < 3) return { score: 0, direction: 'stable' };
  
  const recent = history.slice(-6);
  let risingCount = 0;
  let fallingCount = 0;
  
  for (let i = 1; i < recent.length; i++) {
    if (recent[i] > recent[i - 1]) risingCount++;
    if (recent[i] < recent[i - 1]) fallingCount++;
  }
  
  const totalChanges = recent.length - 1;
  const risingRatio = risingCount / totalChanges;
  const fallingRatio = fallingCount / totalChanges;
  
  let direction: TrendDirection = 'stable';
  let score = 0;
  
  if (risingRatio > 0.6) {
    direction = 'rising';
    score = risingRatio * 15;
  } else if (fallingRatio > 0.6) {
    direction = 'falling';
    score = fallingRatio * 15;
  }
  
  // For inverse parameters (SpO2, BP), falling is dangerous
  if (isInverseParam && direction === 'falling') {
    return { score, direction };
  }
  if (!isInverseParam && direction === 'rising') {
    return { score, direction };
  }
  
  // Non-dangerous direction: reduce score
  return { score: score * 0.3, direction };
}

/**
 * Main risk calculation function.
 * Combines current deviation with trend analysis.
 */
export function calculateRiskScore(vitals: Vitals, history: Vitals[]): {
  score: number;
  level: RiskLevel;
  contributors: RiskContributor[];
  explanation: string;
} {
  const contributions: { param: string; label: string; score: number; direction: TrendDirection }[] = [];
  
  // Heart Rate
  const hrDeviation = parameterDeviation(vitals.heartRate, NORMAL_RANGES.heartRate.min, NORMAL_RANGES.heartRate.max);
  const hrTrend = trendScore(history.map(h => h.heartRate));
  contributions.push({
    param: 'heartRate',
    label: 'Heart Rate',
    score: hrDeviation * 12 + hrTrend.score,
    direction: hrTrend.direction,
  });
  
  // SpO2 (inverse - low is dangerous)
  const spo2Deviation = parameterDeviation(vitals.spO2, NORMAL_RANGES.spO2.min, NORMAL_RANGES.spO2.max, true);
  const spo2Trend = trendScore(history.map(h => h.spO2), true);
  contributions.push({
    param: 'spO2',
    label: 'SpO₂',
    score: spo2Deviation * 14 + spo2Trend.score,
    direction: spo2Trend.direction,
  });
  
  // Systolic BP (inverse - low is dangerous)
  const sbpDeviation = parameterDeviation(vitals.systolicBP, NORMAL_RANGES.systolicBP.min, NORMAL_RANGES.systolicBP.max, true);
  const sbpTrend = trendScore(history.map(h => h.systolicBP), true);
  contributions.push({
    param: 'bloodPressure',
    label: 'Blood Pressure',
    score: sbpDeviation * 11 + sbpTrend.score,
    direction: sbpTrend.direction,
  });
  
  // Lactate (high is dangerous)
  const lacDeviation = parameterDeviation(vitals.lactate, NORMAL_RANGES.lactate.min, NORMAL_RANGES.lactate.max);
  const lacTrend = trendScore(history.map(h => h.lactate));
  contributions.push({
    param: 'lactate',
    label: 'Lactate',
    score: lacDeviation * 13 + lacTrend.score,
    direction: lacTrend.direction,
  });
  
  // Temperature
  const tempDeviation = parameterDeviation(vitals.temperature, NORMAL_RANGES.temperature.min, NORMAL_RANGES.temperature.max);
  const tempTrend = trendScore(history.map(h => h.temperature));
  contributions.push({
    param: 'temperature',
    label: 'Temperature',
    score: tempDeviation * 8 + tempTrend.score,
    direction: tempTrend.direction,
  });
  
  // WBC
  const wbcDeviation = parameterDeviation(vitals.wbc, NORMAL_RANGES.wbc.min, NORMAL_RANGES.wbc.max);
  const wbcTrend = trendScore(history.map(h => h.wbc));
  contributions.push({
    param: 'wbc',
    label: 'WBC',
    score: wbcDeviation * 6 + wbcTrend.score,
    direction: wbcTrend.direction,
  });
  
  // Multi-parameter penalty: if 3+ parameters trending adversely, add penalty
  const adverseTrends = contributions.filter(c => c.score > 5).length;
  const multiParamPenalty = adverseTrends >= 3 ? (adverseTrends - 2) * 5 : 0;
  
  // Calculate total score
  let totalScore = contributions.reduce((sum, c) => sum + c.score, 0) + multiParamPenalty;
  
  // Normalize to 0-100
  totalScore = Math.round(Math.min(100, Math.max(0, totalScore)));
  
  // Determine risk level
  const level = getRiskLevel(totalScore);
  
  // Sort contributors by contribution
  const sortedContributors = contributions
    .filter(c => c.score > 0)
    .sort((a, b) => b.score - a.score);
  
  const riskContributors: RiskContributor[] = sortedContributors.map(c => ({
    parameter: c.param,
    label: c.label,
    contribution: Math.round(c.score),
    direction: c.direction,
    icon: getParamIcon(c.param),
  }));
  
  // Generate explanation
  const explanation = generateExplanation(riskContributors, totalScore, level);
  
  return { score: totalScore, level, contributors: riskContributors, explanation };
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 80) return 'CRITICAL';
  if (score >= 60) return 'HIGH';
  if (score >= 30) return 'MODERATE';
  return 'LOW';
}

export function getRiskColor(level: RiskLevel): string {
  switch (level) {
    case 'CRITICAL': return '#ef4444';
    case 'HIGH': return '#f97316';
    case 'MODERATE': return '#eab308';
    case 'LOW': return '#22c55e';
  }
}

export function getRiskBgColor(level: RiskLevel): string {
  switch (level) {
    case 'CRITICAL': return 'rgba(239, 68, 68, 0.15)';
    case 'HIGH': return 'rgba(249, 115, 22, 0.15)';
    case 'MODERATE': return 'rgba(234, 179, 8, 0.12)';
    case 'LOW': return 'rgba(34, 197, 94, 0.12)';
  }
}

function getParamIcon(param: string): string {
  switch (param) {
    case 'heartRate': return '❤️';
    case 'spO2': return '💧';
    case 'bloodPressure': return '🩸';
    case 'lactate': return '🧪';
    case 'temperature': return '🌡️';
    case 'wbc': return '🔬';
    default: return '📊';
  }
}

function generateExplanation(contributors: RiskContributor[], score: number, level: RiskLevel): string {
  if (contributors.length === 0) return 'All parameters within normal ranges. Patient appears stable.';
  
  const topFactors = contributors.slice(0, 3);
  const factorDescriptions = topFactors.map(c => {
    const directionWord = c.direction === 'rising' ? 'rising' : c.direction === 'falling' ? 'declining' : 'abnormal';
    return `${directionWord} ${c.label.toLowerCase()}`;
  });
  
  let explanation = `Risk ${level === 'CRITICAL' ? 'is critical' : level === 'HIGH' ? 'is elevated' : 'increased'} primarily due to `;
  
  if (factorDescriptions.length === 1) {
    explanation += factorDescriptions[0];
  } else if (factorDescriptions.length === 2) {
    explanation += `${factorDescriptions[0]} and ${factorDescriptions[1]}`;
  } else {
    explanation += `${factorDescriptions.slice(0, -1).join(', ')}, and ${factorDescriptions[factorDescriptions.length - 1]}`;
  }
  
  explanation += ' over the recent observation window.';
  
  if (score >= 80) {
    explanation += ' Immediate clinical review recommended.';
  } else if (score >= 60) {
    explanation += ' Close monitoring advised.';
  }
  
  return explanation;
}

/**
 * What-If Simulator: recalculate risk with adjusted vitals
 */
export function whatIfSimulation(
  currentVitals: Vitals,
  adjustedVitals: Partial<Vitals>,
  history: Vitals[]
): WhatIfResult {
  const currentResult = calculateRiskScore(currentVitals, history);
  
  const newVitals: Vitals = { ...currentVitals, ...adjustedVitals };
  const newResult = calculateRiskScore(newVitals, history);
  
  const change = newResult.score - currentResult.score;
  
  let explanation: string;
  if (change < -10) {
    const improved = Object.keys(adjustedVitals)
      .map(k => NORMAL_RANGES[k as keyof typeof NORMAL_RANGES]?.label || k)
      .join(', ');
    explanation = `Risk decreased in this simulation because ${improved.toLowerCase()} improved toward normal ranges.`;
  } else if (change > 10) {
    explanation = 'Risk increased in this simulation due to worsening parameter values.';
  } else {
    explanation = 'Minimal change in risk score with these adjustments.';
  }
  
  return {
    currentScore: currentResult.score,
    currentLevel: currentResult.level,
    adjustedScore: newResult.score,
    adjustedLevel: newResult.level,
    change,
    explanation,
  };
}

export { NORMAL_RANGES };
