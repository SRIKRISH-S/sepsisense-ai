// ============================================================
// SEPSISENSE AI — Core Type Definitions
// Clinical Decision Support Prototype
// ============================================================

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'WATCH';

export type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'ESCALATED' | 'RESOLVED';

export type TrendDirection = 'rising' | 'falling' | 'stable';

export type Sex = 'M' | 'F';

export interface Vitals {
  heartRate: number;
  systolicBP: number;
  diastolicBP: number;
  spO2: number;
  temperature: number;
  lactate: number;
  wbc: number;
  timestamp: string;
}

export interface VitalTrend {
  parameter: string;
  direction: TrendDirection;
  label: string;
  value: number;
  unit: string;
  isAbnormal: boolean;
}

export interface RiskContributor {
  parameter: string;
  label: string;
  contribution: number;
  direction: TrendDirection;
  icon: string;
}

export interface RiskSnapshot {
  score: number;
  level: RiskLevel;
  timestamp: string;
}

export interface Patient {
  id: string;
  bed: string;
  age: number;
  sex: Sex;
  admissionDate: string;
  diagnosis: string;
  currentVitals: Vitals;
  vitalHistory: Vitals[];
  riskScore: number;
  riskLevel: RiskLevel;
  riskTrend: TrendDirection;
  riskHistory: RiskSnapshot[];
  contributors: RiskContributor[];
  trendDuration: string;
  trendExplanation: string;
  alertState: AlertStatus | null;
  lastUpdated: string;
}

export interface Alert {
  id: string;
  patientId: string;
  bed: string;
  severity: AlertSeverity;
  riskScore: number;
  timestamp: string;
  trigger: string;
  contributors: RiskContributor[];
  status: AlertStatus;
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  escalatedAt?: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  patientId: string;
  event: string;
  riskScore?: number;
  alertSeverity?: AlertSeverity;
  action?: string;
  user?: string;
  status: string;
}

export interface EscalationStep {
  step: number;
  label: string;
  description: string;
  completed: boolean;
  timestamp?: string;
}

export interface ICUStats {
  totalPatients: number;
  lowRisk: number;
  moderateRisk: number;
  highRisk: number;
  critical: number;
  requireAttention: number;
}

export interface WhatIfResult {
  currentScore: number;
  currentLevel: RiskLevel;
  adjustedScore: number;
  adjustedLevel: RiskLevel;
  change: number;
  explanation: string;
}

export interface DemoStage {
  stage: number;
  title: string;
  description: string;
  patientState: Partial<Patient>;
}

export interface SimulationState {
  isRunning: boolean;
  isPaused: boolean;
  speed: number;
  currentTick: number;
  totalTicks: number;
}
