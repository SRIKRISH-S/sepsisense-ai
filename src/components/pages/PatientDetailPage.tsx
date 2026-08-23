'use client';
// ============================================================
// SEPSISENSE AI — Patient Detail Page
// Deep patient view: vitals, risk timeline, explainability,
// what-if simulator, alerts, escalation workflow
// ============================================================

import React, { useState, useMemo } from 'react';
import { useApp } from '@/lib/store';
import { getRiskColor, getRiskBgColor, whatIfSimulation, NORMAL_RANGES } from '@/lib/risk-engine';
import { formatTime, getTrendArrow, timeAgo } from '@/lib/utils';
import RiskGauge from '../RiskGauge';
import VitalChart, { RiskTimeline } from '../Charts';
import { IconArrowRight, IconCheck, IconAlertTriangle, IconInfo, IconSliders } from '../Icons';
import type { EscalationStep, Vitals } from '@/lib/types';

const TABS = ['Overview', 'Vitals', 'Risk', 'Explain', 'What-If', 'Alerts', 'Audit'];

export default function PatientDetailPage() {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('Overview');
  
  const patient = state.patients.find(p => p.id === state.selectedPatientId);
  
  if (!patient) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <div style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Patient not found</div>
        <button className="btn-secondary" style={{ marginTop: 12 }} onClick={() => dispatch({ type: 'SELECT_PATIENT', id: null })}>
          Back to Dashboard
        </button>
      </div>
    );
  }
  
  const riskColor = getRiskColor(patient.riskLevel);
  const v = patient.currentVitals;
  
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      {/* Back button */}
      <button className="btn-ghost" onClick={() => dispatch({ type: 'SELECT_PATIENT', id: null })} style={{ marginBottom: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        ← Back
      </button>
      
      {/* Header */}
      <div className="glass-card-static" style={{ padding: '20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{patient.id}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'var(--bg-elevated)', padding: '3px 8px', borderRadius: 4, fontWeight: 600 }}>
                {patient.bed}
              </span>
              <span className={`risk-badge risk-badge-${patient.riskLevel.toLowerCase()}`}>
                {patient.riskLevel}
              </span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {patient.age}y {patient.sex === 'M' ? 'Male' : 'Female'} • {patient.diagnosis}
            </div>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Last updated: {timeAgo(patient.lastUpdated)}
            </div>
          </div>
          <RiskGauge score={patient.riskScore} level={patient.riskLevel} size={100} />
        </div>
        
        {/* Risk trajectory */}
        {patient.riskHistory.length > 2 && (
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>TRAJECTORY:</span>
            {patient.riskHistory.slice(-5).map((r, i) => (
              <React.Fragment key={i}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: getRiskColor(r.level), fontFamily: 'var(--font-mono)' }}>
                  {r.score}
                </span>
                {i < Math.min(patient.riskHistory.length, 5) - 1 && (
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>→</span>
                )}
              </React.Fragment>
            ))}
            {patient.riskTrend !== 'stable' && (
              <span style={{ fontSize: '0.65rem', color: riskColor, fontWeight: 600 }}>
                {getTrendArrow(patient.riskTrend)} Risk {patient.riskTrend} rapidly
              </span>
            )}
          </div>
        )}
      </div>
      
      {/* Tab Bar */}
      <div className="tab-bar" style={{ marginBottom: 16 }}>
        {TABS.map(tab => (
          <button
            key={tab}
            className={`tab-item ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      
      {/* Tab Content */}
      <div className="page-enter" key={activeTab}>
        {activeTab === 'Overview' && <OverviewTab patient={patient} />}
        {activeTab === 'Vitals' && <VitalsTab patient={patient} />}
        {activeTab === 'Risk' && <RiskTab patient={patient} />}
        {activeTab === 'Explain' && <ExplainTab patient={patient} />}
        {activeTab === 'What-If' && <WhatIfTab patient={patient} />}
        {activeTab === 'Alerts' && <AlertsTab patient={patient} state={state} dispatch={dispatch} />}
        {activeTab === 'Audit' && <AuditTab patient={patient} state={state} />}
      </div>
    </div>
  );
}

// ============================================================
// OVERVIEW TAB
// ============================================================

function OverviewTab({ patient }: { patient: any }) {
  const v = patient.currentVitals;
  const riskColor = getRiskColor(patient.riskLevel);
  
  return (
    <div>
      {/* Vital Summary Grid */}
      <div className="glass-card-static" style={{ padding: 16, marginBottom: 12 }}>
        <div className="section-title">Current Vitals</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 10 }}>
          {[
            { label: 'Heart Rate', value: v.heartRate, unit: 'bpm', abnormal: v.heartRate > 100 || v.heartRate < 60 },
            { label: 'Systolic BP', value: v.systolicBP, unit: 'mmHg', abnormal: v.systolicBP < 100 },
            { label: 'Diastolic BP', value: v.diastolicBP, unit: 'mmHg', abnormal: v.diastolicBP < 60 },
            { label: 'SpO₂', value: `${v.spO2}%`, abnormal: v.spO2 < 95 },
            { label: 'Temperature', value: `${v.temperature}°C`, abnormal: v.temperature > 38 },
            { label: 'Lactate', value: v.lactate, unit: 'mmol/L', abnormal: v.lactate > 2 },
            { label: 'WBC', value: v.wbc, unit: '×10³/μL', abnormal: v.wbc > 11 || v.wbc < 4 },
          ].map(vital => (
            <div key={vital.label} style={{
              padding: '10px', borderRadius: 'var(--radius-sm)',
              background: vital.abnormal ? 'rgba(239,68,68,0.06)' : 'var(--bg-elevated)',
              border: vital.abnormal ? '1px solid rgba(239,68,68,0.15)' : '1px solid var(--border-subtle)',
            }}>
              <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: 2 }}>{vital.label}</div>
              <div style={{
                fontSize: '1rem', fontWeight: 800,
                color: vital.abnormal ? 'var(--risk-high)' : 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
              }}>
                {vital.value}
              </div>
              {vital.unit && <div style={{ fontSize: '0.5rem', color: 'var(--text-muted)' }}>{vital.unit}</div>}
            </div>
          ))}
        </div>
      </div>
      
      {/* Trend Explanation */}
      <div className="glass-card-static" style={{ padding: 16, marginBottom: 12 }}>
        <div className="section-title">Trend Analysis</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {patient.trendExplanation}
        </div>
        {patient.trendDuration && patient.trendDuration !== '—' && (
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 8 }}>
            Trend duration: {patient.trendDuration}
          </div>
        )}
      </div>
      
      {/* Risk Timeline (compact) */}
      <RiskTimeline riskHistory={patient.riskHistory} height={150} />
    </div>
  );
}

// ============================================================
// VITALS TAB
// ============================================================

function VitalsTab({ patient }: { patient: any }) {
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <VitalChart history={patient.vitalHistory} parameter="heartRate" label="Heart Rate (bpm)" color="#ef4444" />
      <VitalChart history={patient.vitalHistory} parameter="systolicBP" label="Systolic Blood Pressure (mmHg)" color="#3b82f6" />
      <VitalChart history={patient.vitalHistory} parameter="spO2" label="SpO₂ (%)" color="#06b6d4" />
      <VitalChart history={patient.vitalHistory} parameter="temperature" label="Temperature (°C)" color="#f97316" />
      <VitalChart history={patient.vitalHistory} parameter="lactate" label="Lactate (mmol/L)" color="#eab308" />
      <VitalChart history={patient.vitalHistory} parameter="wbc" label="WBC (×10³/μL)" color="#8b5cf6" />
    </div>
  );
}

// ============================================================
// RISK TAB
// ============================================================

function RiskTab({ patient }: { patient: any }) {
  return (
    <div>
      <RiskTimeline riskHistory={patient.riskHistory} height={220} />
      
      <div className="glass-card-static" style={{ padding: 16, marginTop: 12 }}>
        <div className="section-title">Risk Score History</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {patient.riskHistory.slice(-8).map((r: any, i: number) => (
            <div key={i} style={{
              padding: '6px 10px', borderRadius: 'var(--radius-sm)',
              background: getRiskBgColor(r.level),
              border: `1px solid ${getRiskColor(r.level)}33`,
              textAlign: 'center', minWidth: 50,
            }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: getRiskColor(r.level), fontFamily: 'var(--font-mono)' }}>
                {r.score}
              </div>
              <div style={{ fontSize: '0.5rem', color: getRiskColor(r.level), fontWeight: 600 }}>{r.level}</div>
              <div style={{ fontSize: '0.45rem', color: 'var(--text-muted)' }}>{formatTime(r.timestamp)}</div>
            </div>
          ))}
        </div>
      </div>
      
      <div style={{ marginTop: 12, padding: 12, background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <IconInfo size={14} color="var(--accent-primary)" />
          <span style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--accent-primary)' }}>Prototype Risk Engine</span>
        </div>
        <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Risk scores are computed using a deterministic trend-based engine analyzing multiple vital parameters. 
          Designed for future replacement with validated time-series ML models.
        </p>
      </div>
    </div>
  );
}

// ============================================================
// EXPLAINABILITY TAB — WHY IS THE RISK HIGH?
// ============================================================

function ExplainTab({ patient }: { patient: any }) {
  const riskColor = getRiskColor(patient.riskLevel);
  const maxContribution = Math.max(...patient.contributors.map((c: any) => c.contribution), 1);
  
  return (
    <div>
      <div className="glass-card-static" style={{ padding: 20, marginBottom: 12 }}>
        <div style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 16 }}>
          Why is the risk {patient.riskLevel.toLowerCase()}?
        </div>
        
        {/* Risk Score */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <RiskGauge score={patient.riskScore} level={patient.riskLevel} size={80} />
          <div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: 4 }}>Risk Score</div>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: riskColor, fontFamily: 'var(--font-mono)' }}>
              {patient.riskScore}
            </div>
          </div>
        </div>
        
        {/* Contribution Bars */}
        <div className="section-title">Main Contributing Factors</div>
        <div style={{ display: 'grid', gap: 10 }}>
          {patient.contributors.map((c: any, i: number) => (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>{c.icon}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>{c.label}</span>
                  <span style={{
                    fontSize: '0.6rem', fontWeight: 600,
                    color: c.direction === 'rising' ? 'var(--risk-high)' : c.direction === 'falling' ? 'var(--risk-high)' : 'var(--text-muted)',
                  }}>
                    {getTrendArrow(c.direction)}
                  </span>
                </div>
                <span style={{
                  fontSize: '0.75rem', fontWeight: 800,
                  color: riskColor, fontFamily: 'var(--font-mono)',
                }}>
                  +{c.contribution}
                </span>
              </div>
              <div className="contrib-bar">
                <div
                  className="contrib-bar-fill"
                  style={{
                    width: `${(c.contribution / maxContribution) * 100}%`,
                    background: `linear-gradient(90deg, ${riskColor}, ${riskColor}88)`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Natural Language Explanation */}
      <div className="glass-card-static" style={{ padding: 16, marginBottom: 12 }}>
        <div className="section-title">AI Explanation</div>
        <div style={{
          fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7,
          padding: '12px 16px',
          background: 'var(--bg-elevated)',
          borderRadius: 'var(--radius-md)',
          borderLeft: `3px solid ${riskColor}`,
        }}>
          &ldquo;{patient.trendExplanation}&rdquo;
        </div>
      </div>
      
      {/* Direction Summary */}
      <div className="glass-card-static" style={{ padding: 16, marginBottom: 12 }}>
        <div className="section-title">Parameter Directions</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {patient.contributors.map((c: any, i: number) => (
            <div key={i} style={{
              padding: '6px 12px', borderRadius: 20,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.7rem',
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <span style={{
                color: c.direction !== 'stable' ? 'var(--risk-high)' : 'var(--text-muted)',
                fontWeight: 700,
              }}>
                {getTrendArrow(c.direction)}
              </span>
              <span style={{ color: 'var(--text-secondary)' }}>{c.label}</span>
            </div>
          ))}
        </div>
        {patient.trendDuration && patient.trendDuration !== '—' && (
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 8 }}>
            Trend duration: {patient.trendDuration}
          </div>
        )}
      </div>
      
      {/* Disclaimer */}
      <div style={{
        padding: 10, background: 'rgba(249,115,22,0.06)',
        border: '1px solid rgba(249,115,22,0.15)', borderRadius: 'var(--radius-sm)',
        fontSize: '0.6rem', color: 'rgba(249,115,22,0.7)',
      }}>
        <strong>Explainability / Simulated Contribution Analysis</strong> — These contribution values are generated by the prototype risk engine for demonstration purposes. Not clinically validated SHAP outputs.
      </div>
    </div>
  );
}

// ============================================================
// WHAT-IF SIMULATOR
// ============================================================

function WhatIfTab({ patient }: { patient: any }) {
  const [adjusted, setAdjusted] = useState<Partial<Vitals>>({});
  
  const currentVitals = patient.currentVitals;
  const adjustedVitals = { ...currentVitals, ...adjusted };
  
  const result = useMemo(() => {
    return whatIfSimulation(currentVitals, adjusted, patient.vitalHistory);
  }, [adjusted, currentVitals, patient.vitalHistory]);
  
  const sliders = [
    { key: 'heartRate', label: 'Heart Rate', min: 40, max: 160, step: 1, unit: 'bpm' },
    { key: 'systolicBP', label: 'Systolic BP', min: 60, max: 180, step: 1, unit: 'mmHg' },
    { key: 'diastolicBP', label: 'Diastolic BP', min: 30, max: 110, step: 1, unit: 'mmHg' },
    { key: 'spO2', label: 'SpO₂', min: 80, max: 100, step: 0.5, unit: '%' },
    { key: 'temperature', label: 'Temperature', min: 35, max: 41, step: 0.1, unit: '°C' },
    { key: 'lactate', label: 'Lactate', min: 0.3, max: 8, step: 0.1, unit: 'mmol/L' },
    { key: 'wbc', label: 'WBC', min: 2, max: 30, step: 0.1, unit: '×10³/μL' },
  ];
  
  return (
    <div>
      {/* Comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <div className="glass-card-static" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginBottom: 4 }}>CURRENT</div>
          <RiskGauge score={result.currentScore} level={result.currentLevel} size={80} />
        </div>
        <div style={{ fontSize: '1.5rem', color: 'var(--text-muted)' }}>→</div>
        <div className="glass-card-static" style={{ padding: 16, textAlign: 'center' }}>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginBottom: 4 }}>ADJUSTED</div>
          <RiskGauge score={result.adjustedScore} level={result.adjustedLevel} size={80} />
        </div>
      </div>
      
      {/* Change indicator */}
      <div className="glass-card-static" style={{ padding: 12, marginBottom: 16, textAlign: 'center' }}>
        <span style={{
          fontSize: '1rem', fontWeight: 800, fontFamily: 'var(--font-mono)',
          color: result.change > 0 ? 'var(--risk-critical)' : result.change < 0 ? 'var(--risk-low)' : 'var(--text-muted)',
        }}>
          {result.change > 0 ? '+' : ''}{result.change}
        </span>
        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: 6 }}>risk score change</span>
        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: 6 }}>
          {result.explanation}
        </div>
      </div>
      
      {/* Sliders */}
      <div className="glass-card-static" style={{ padding: 16, marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div className="section-title" style={{ margin: 0 }}>Adjust Parameters</div>
          <button className="btn-ghost btn-sm" onClick={() => setAdjusted({})}>Reset</button>
        </div>
        
        <div style={{ display: 'grid', gap: 14 }}>
          {sliders.map(s => {
            const currentVal = currentVitals[s.key as keyof Vitals] as number;
            const adjustedVal = (adjusted[s.key as keyof Vitals] as number) ?? currentVal;
            const isChanged = s.key in adjusted;
            
            return (
              <div key={s.key} className="slider-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 600, color: isChanged ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
                    {s.label}
                  </span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: isChanged ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                    {typeof adjustedVal === 'number' ? (Number.isInteger(s.step) ? adjustedVal : adjustedVal.toFixed(1)) : adjustedVal} {s.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={adjustedVal}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setAdjusted(prev => ({ ...prev, [s.key]: val }));
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.5rem', color: 'var(--text-muted)' }}>
                  <span>{s.min}</span>
                  <span style={{ color: 'var(--text-muted)' }}>Current: {typeof currentVal === 'number' ? (Number.isInteger(s.step) ? currentVal : currentVal.toFixed(1)) : currentVal}</span>
                  <span>{s.max}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Disclaimer */}
      <div style={{
        padding: 10, background: 'rgba(249,115,22,0.06)',
        border: '1px solid rgba(249,115,22,0.15)', borderRadius: 'var(--radius-sm)',
        fontSize: '0.6rem', color: 'rgba(249,115,22,0.7)',
        textAlign: 'center',
      }}>
        <strong>Simulation only — not a treatment recommendation.</strong><br />
        This is a mathematical demonstration of how parameter changes affect the risk model.
      </div>
    </div>
  );
}

// ============================================================
// ALERTS TAB
// ============================================================

function AlertsTab({ patient, state, dispatch }: { patient: any; state: any; dispatch: any }) {
  const patientAlerts = state.alerts.filter((a: any) => a.patientId === patient.id);
  
  // Escalation workflow
  const steps: EscalationStep[] = [
    { step: 1, label: 'AI Detected', description: 'Risk engine identified deterioration pattern', completed: patientAlerts.length > 0, timestamp: patientAlerts[0]?.timestamp },
    { step: 2, label: 'Explained', description: 'Contributing factors analyzed', completed: patientAlerts.length > 0 },
    { step: 3, label: 'Nurse Notified', description: 'Alert sent to nursing station', completed: patientAlerts.some((a: any) => a.status !== 'ACTIVE') },
    { step: 4, label: 'Acknowledged', description: 'Nurse reviewed alert', completed: patientAlerts.some((a: any) => a.status === 'ACKNOWLEDGED' || a.status === 'ESCALATED') },
    { step: 5, label: 'Clinician Review', description: 'Escalated for physician review', completed: patientAlerts.some((a: any) => a.status === 'ESCALATED') },
  ];
  
  return (
    <div>
      {/* Escalation Workflow */}
      <div className="glass-card-static" style={{ padding: 16, marginBottom: 12 }}>
        <div className="section-title">Alert Escalation Workflow</div>
        {steps.map((step, i) => (
          <div key={i} className="workflow-step">
            <div className={`workflow-dot ${step.completed ? 'workflow-dot-completed' : i === steps.findIndex(s => !s.completed) ? 'workflow-dot-active' : 'workflow-dot-pending'}`}>
              {step.completed ? <IconCheck size={14} /> : step.step}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: step.completed ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {step.label}
              </div>
              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{step.description}</div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Patient Alerts */}
      {patientAlerts.length === 0 ? (
        <div className="glass-card-static" style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No active alerts for this patient</div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4 }}>Patient is within acceptable risk parameters</div>
        </div>
      ) : (
        patientAlerts.map((alert: any) => (
          <div key={alert.id} className="glass-card-static" style={{
            padding: 16, marginBottom: 8,
            borderLeft: `3px solid ${alert.severity === 'CRITICAL' ? 'var(--risk-critical)' : alert.severity === 'HIGH' ? 'var(--risk-high)' : 'var(--risk-moderate)'}`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className={`risk-badge risk-badge-${alert.severity === 'CRITICAL' ? 'critical' : alert.severity === 'HIGH' ? 'high' : 'moderate'}`}>
                {alert.severity} ALERT
              </span>
              <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{timeAgo(alert.timestamp)}</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 8 }}>{alert.trigger}</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              Status: <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{alert.status}</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {alert.status === 'ACTIVE' && (
                <>
                  <button className="btn-primary btn-sm" onClick={() => dispatch({ type: 'ACKNOWLEDGE_ALERT', alertId: alert.id })}>
                    <IconCheck size={12} /> Acknowledge
                  </button>
                  <button className="btn-danger btn-sm" onClick={() => dispatch({ type: 'ESCALATE_ALERT', alertId: alert.id })}>
                    <IconAlertTriangle size={12} /> Escalate
                  </button>
                </>
              )}
              {alert.status === 'ACKNOWLEDGED' && (
                <button className="btn-danger btn-sm" onClick={() => dispatch({ type: 'ESCALATE_ALERT', alertId: alert.id })}>
                  <IconAlertTriangle size={12} /> Escalate for Clinician Review
                </button>
              )}
              {alert.status === 'ESCALATED' && (
                <span style={{ fontSize: '0.65rem', color: 'var(--risk-moderate)', fontWeight: 600 }}>
                  ⏳ Pending clinician review
                </span>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ============================================================
// AUDIT TAB
// ============================================================

function AuditTab({ patient, state }: { patient: any; state: any }) {
  const events = state.auditLog.filter((e: any) => e.patientId === patient.id);
  
  return (
    <div>
      <div className="glass-card-static" style={{ padding: 16 }}>
        <div className="section-title">Patient Audit Trail</div>
        {events.length === 0 ? (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '16px 0', textAlign: 'center' }}>
            No events recorded during the current simulation
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 4 }}>
            {events.map((event: any, i: number) => (
              <div key={i} style={{
                display: 'flex', gap: 12, padding: '8px 0',
                borderBottom: i < events.length - 1 ? '1px solid var(--border-subtle)' : 'none',
              }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap', minWidth: 45 }}>
                  {formatTime(event.timestamp)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-primary)' }}>{event.event}</div>
                  {event.user && <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>By: {event.user}</div>}
                </div>
                {event.riskScore && (
                  <span style={{ fontSize: '0.65rem', fontWeight: 700, color: getRiskColor(event.alertSeverity === 'CRITICAL' ? 'CRITICAL' : 'HIGH'), fontFamily: 'var(--font-mono)' }}>
                    {event.riskScore}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
