'use client';
// ============================================================
// SEPSISENSE AI — Global Application Store
// React Context-based state management
// ============================================================

import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import { Patient, Alert, AuditEvent, SimulationState, DemoStage } from './types';
import { generatePatients, generateAlerts, generateAuditLog } from './mock-data';
import { calculateRiskScore, getRiskLevel } from './risk-engine';

// ============================================================
// STATE
// ============================================================

interface AppState {
  patients: Patient[];
  alerts: Alert[];
  auditLog: AuditEvent[];
  selectedPatientId: string | null;
  currentPage: string;
  isRoundMode: boolean;
  isDemoMode: boolean;
  demoStage: number;
  simulation: SimulationState;
  notifications: Notification[];
  icuName: string;
  alertThreshold: number;
  toasts: ToastMessage[];
}

interface Notification {
  id: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'critical';
  duration?: number;
}

const initialState: AppState = {
  patients: [],
  alerts: [],
  auditLog: [],
  selectedPatientId: null,
  currentPage: 'landing',
  isRoundMode: false,
  isDemoMode: false,
  demoStage: 0,
  simulation: {
    isRunning: false,
    isPaused: false,
    speed: 1,
    currentTick: 0,
    totalTicks: 100,
  },
  notifications: [],
  icuName: 'ICU-A',
  alertThreshold: 60,
  toasts: [],
};

// ============================================================
// ACTIONS
// ============================================================

type Action =
  | { type: 'INIT_DATA' }
  | { type: 'SET_PAGE'; page: string }
  | { type: 'SELECT_PATIENT'; id: string | null }
  | { type: 'TOGGLE_ROUND_MODE' }
  | { type: 'START_DEMO' }
  | { type: 'NEXT_DEMO_STAGE' }
  | { type: 'RESET_DEMO' }
  | { type: 'START_SIMULATION' }
  | { type: 'PAUSE_SIMULATION' }
  | { type: 'RESET_SIMULATION' }
  | { type: 'SET_SIMULATION_SPEED'; speed: number }
  | { type: 'SIMULATION_TICK' }
  | { type: 'ACKNOWLEDGE_ALERT'; alertId: string }
  | { type: 'ESCALATE_ALERT'; alertId: string }
  | { type: 'ADD_TOAST'; toast: ToastMessage }
  | { type: 'REMOVE_TOAST'; id: string }
  | { type: 'UPDATE_PATIENT'; patient: Patient }
  | { type: 'SET_ICU_NAME'; name: string }
  | { type: 'SET_ALERT_THRESHOLD'; threshold: number }
  | { type: 'ADD_AUDIT_EVENT'; event: AuditEvent }
  | { type: 'RUN_DETERIORATION_DEMO' }
  | { type: 'SET_DEMO_STAGE'; stage: number };

// ============================================================
// DEMO STAGES
// ============================================================

const DEMO_STAGES: DemoStage[] = [
  {
    stage: 1,
    title: 'Patient Stable',
    description: 'Patient P-003 is stable with normal vitals. Risk score is low.',
    patientState: {
      riskScore: 22,
      riskLevel: 'LOW',
      riskTrend: 'stable',
      trendExplanation: 'All parameters within normal ranges. Patient appears stable.',
    },
  },
  {
    stage: 2,
    title: 'Subtle Deterioration Detected',
    description: 'AI detects early trend changes — heart rate gradually increasing, SpO₂ dipping slightly.',
    patientState: {
      riskScore: 42,
      riskLevel: 'MODERATE',
      riskTrend: 'rising',
      trendExplanation: 'Trend emerging: heart rate shows sustained increase over 2 hours while SpO₂ shows minor decline.',
    },
  },
  {
    stage: 3,
    title: 'Risk Trajectory Increasing',
    description: 'Multiple parameters now trending adversely. Alert generated for clinical attention.',
    patientState: {
      riskScore: 67,
      riskLevel: 'HIGH',
      riskTrend: 'rising',
      trendExplanation: 'Risk is elevated primarily due to rising heart rate, declining SpO₂, and falling blood pressure over the recent observation window. Close monitoring advised.',
    },
  },
  {
    stage: 4,
    title: 'Explainable High-Risk Alert',
    description: 'Critical risk reached. Escalation recommended. Full explainability available.',
    patientState: {
      riskScore: 84,
      riskLevel: 'CRITICAL',
      riskTrend: 'rising',
      trendExplanation: 'Risk is critical primarily due to rising heart rate, declining SpO₂, falling blood pressure, and elevated lactate over the recent observation window. Immediate clinical review recommended.',
    },
  },
  {
    stage: 5,
    title: 'Clinician Review Workflow',
    description: 'Alert acknowledged by nurse, escalated for clinician review. Complete audit trail recorded.',
    patientState: {
      riskScore: 84,
      riskLevel: 'CRITICAL',
      riskTrend: 'rising',
      alertState: 'ESCALATED',
      trendExplanation: 'Risk is critical primarily due to rising heart rate, declining SpO₂, falling blood pressure, and elevated lactate over the recent observation window. Immediate clinical review recommended.',
    },
  },
];

// ============================================================
// REDUCER
// ============================================================

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'INIT_DATA': {
      const patients = generatePatients();
      const alerts = generateAlerts(patients);
      const auditLog = generateAuditLog(patients, alerts);
      return { ...state, patients, alerts, auditLog };
    }
    
    case 'SET_PAGE':
      return { ...state, currentPage: action.page };
    
    case 'SELECT_PATIENT':
      return { ...state, selectedPatientId: action.id };
    
    case 'TOGGLE_ROUND_MODE':
      return { ...state, isRoundMode: !state.isRoundMode };
    
    case 'START_DEMO':
      return { ...state, isDemoMode: true, demoStage: 1 };
    
    case 'NEXT_DEMO_STAGE': {
      const nextStage = Math.min(state.demoStage + 1, DEMO_STAGES.length);
      return { ...state, demoStage: nextStage };
    }
    
    case 'SET_DEMO_STAGE':
      return { ...state, demoStage: action.stage };
    
    case 'RESET_DEMO':
      return { ...state, isDemoMode: false, demoStage: 0 };
    
    case 'START_SIMULATION':
      return {
        ...state,
        simulation: { ...state.simulation, isRunning: true, isPaused: false },
      };
    
    case 'PAUSE_SIMULATION':
      return {
        ...state,
        simulation: { ...state.simulation, isPaused: !state.simulation.isPaused },
      };
    
    case 'RESET_SIMULATION': {
      const patients = generatePatients();
      const alerts = generateAlerts(patients);
      return {
        ...state,
        patients,
        alerts,
        simulation: { ...initialState.simulation },
      };
    }
    
    case 'SET_SIMULATION_SPEED':
      return {
        ...state,
        simulation: { ...state.simulation, speed: action.speed },
      };
    
    case 'SIMULATION_TICK': {
      if (!state.simulation.isRunning || state.simulation.isPaused) return state;
      
      const tick = state.simulation.currentTick + 1;
      const updatedPatients = state.patients.map(patient => {
        // Only deteriorate certain patients during simulation
        if (patient.riskLevel === 'CRITICAL' || patient.riskLevel === 'HIGH' || patient.riskTrend === 'rising') {
          const noise = () => (Math.random() - 0.5) * 3;
          const deteriorationFactor = patient.riskLevel === 'CRITICAL' ? 0.3 : 0.5;
          
          const newVitals = {
            ...patient.currentVitals,
            heartRate: Math.round(Math.min(150, patient.currentVitals.heartRate + Math.random() * deteriorationFactor + noise())),
            systolicBP: Math.round(Math.max(60, patient.currentVitals.systolicBP - Math.random() * deteriorationFactor * 0.5 + noise())),
            diastolicBP: Math.round(Math.max(35, patient.currentVitals.diastolicBP - Math.random() * deteriorationFactor * 0.3 + noise())),
            spO2: Math.round(Math.max(80, Math.min(100, patient.currentVitals.spO2 - Math.random() * deteriorationFactor * 0.2 + noise() * 0.3)) * 10) / 10,
            temperature: Math.round((patient.currentVitals.temperature + (Math.random() - 0.4) * 0.05) * 10) / 10,
            lactate: Math.round(Math.max(0.3, patient.currentVitals.lactate + Math.random() * deteriorationFactor * 0.05) * 10) / 10,
            wbc: Math.round(Math.max(2, patient.currentVitals.wbc + (Math.random() - 0.3) * 0.1) * 10) / 10,
            timestamp: new Date().toISOString(),
          };
          
          const newHistory = [...patient.vitalHistory.slice(1), newVitals];
          const result = calculateRiskScore(newVitals, newHistory);
          const newRiskHistory = [...patient.riskHistory.slice(1), { score: result.score, level: result.level, timestamp: new Date().toISOString() }];
          
          return {
            ...patient,
            currentVitals: newVitals,
            vitalHistory: newHistory,
            riskScore: result.score,
            riskLevel: result.level,
            contributors: result.contributors,
            trendExplanation: result.explanation,
            riskHistory: newRiskHistory,
            lastUpdated: new Date().toISOString(),
          };
        }
        return patient;
      });
      
      return {
        ...state,
        patients: updatedPatients,
        alerts: generateAlerts(updatedPatients),
        simulation: { ...state.simulation, currentTick: tick },
      };
    }
    
    case 'ACKNOWLEDGE_ALERT': {
      const updatedAlerts = state.alerts.map(a =>
        a.id === action.alertId
          ? { ...a, status: 'ACKNOWLEDGED' as const, acknowledgedBy: 'Nurse R. Sharma', acknowledgedAt: new Date().toISOString() }
          : a
      );
      const alert = state.alerts.find(a => a.id === action.alertId);
      const newAuditEvent: AuditEvent = {
        id: `EVT-${Date.now()}`,
        timestamp: new Date().toISOString(),
        patientId: alert?.patientId || 'UNKNOWN',
        event: 'Alert acknowledged by nurse',
        action: 'ACKNOWLEDGED',
        user: 'Nurse R. Sharma',
        status: 'COMPLETED',
      };
      return { ...state, alerts: updatedAlerts, auditLog: [newAuditEvent, ...state.auditLog] };
    }
    
    case 'ESCALATE_ALERT': {
      const updatedAlerts = state.alerts.map(a =>
        a.id === action.alertId
          ? { ...a, status: 'ESCALATED' as const, escalatedAt: new Date().toISOString() }
          : a
      );
      const alert = state.alerts.find(a => a.id === action.alertId);
      const newAuditEvent: AuditEvent = {
        id: `EVT-${Date.now()}`,
        timestamp: new Date().toISOString(),
        patientId: alert?.patientId || 'UNKNOWN',
        event: 'Escalated for clinician review',
        action: 'ESCALATED',
        user: 'Nurse R. Sharma',
        status: 'PENDING',
      };
      return { ...state, alerts: updatedAlerts, auditLog: [newAuditEvent, ...state.auditLog] };
    }
    
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.toast] };
    
    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter(t => t.id !== action.id) };
    
    case 'UPDATE_PATIENT': {
      const updatedPatients = state.patients.map(p =>
        p.id === action.patient.id ? action.patient : p
      );
      return { ...state, patients: updatedPatients, alerts: generateAlerts(updatedPatients) };
    }
    
    case 'SET_ICU_NAME':
      return { ...state, icuName: action.name };
    
    case 'SET_ALERT_THRESHOLD':
      return { ...state, alertThreshold: action.threshold };
    
    case 'ADD_AUDIT_EVENT':
      return { ...state, auditLog: [action.event, ...state.auditLog] };
    
    case 'RUN_DETERIORATION_DEMO': {
      return { ...state, isDemoMode: true, demoStage: 1, currentPage: 'dashboard' };
    }
    
    default:
      return state;
  }
}

// ============================================================
// CONTEXT
// ============================================================

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  demoStages: DemoStage[];
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const initialized = useRef(false);
  
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      dispatch({ type: 'INIT_DATA' });
    }
  }, []);
  
  // Simulation timer
  useEffect(() => {
    if (!state.simulation.isRunning || state.simulation.isPaused) return;
    
    const interval = setInterval(() => {
      dispatch({ type: 'SIMULATION_TICK' });
    }, 3000 / state.simulation.speed);
    
    return () => clearInterval(interval);
  }, [state.simulation.isRunning, state.simulation.isPaused, state.simulation.speed]);
  
  // Auto-remove toasts
  useEffect(() => {
    state.toasts.forEach(toast => {
      const duration = toast.duration || 4000;
      setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', id: toast.id });
      }, duration);
    });
  }, [state.toasts]);
  
  return (
    <AppContext.Provider value={{ state, dispatch, demoStages: DEMO_STAGES }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

export { DEMO_STAGES };
