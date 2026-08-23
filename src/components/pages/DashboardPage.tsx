'use client';
// ============================================================
// SEPSISENSE AI — Dashboard (Hero Screen)
// KPIs, risk overview, priority queue, ICU heatmap
// ============================================================

import React from 'react';
import { useApp } from '@/lib/store';
import { getRiskColor, getRiskBgColor } from '@/lib/risk-engine';
import { riskLevelOrder, getTrendArrow, timeAgo } from '@/lib/utils';
import RiskGauge from '../RiskGauge';
import { IconArrowUp, IconArrowDown, IconEye, IconSimulation, IconZap } from '../Icons';
import type { Patient, RiskLevel } from '@/lib/types';

export default function DashboardPage() {
  const { state, dispatch } = useApp();
  const { patients, alerts } = state;

  // Stats
  const critical = patients.filter(p => p.riskLevel === 'CRITICAL').length;
  const high = patients.filter(p => p.riskLevel === 'HIGH').length;
  const moderate = patients.filter(p => p.riskLevel === 'MODERATE').length;
  const low = patients.filter(p => p.riskLevel === 'LOW').length;
  const attention = patients.filter(p => p.riskLevel === 'CRITICAL' || p.riskLevel === 'HIGH').length;

  // Sort patients by risk (critical first)
  const sorted = [...patients].sort((a, b) => riskLevelOrder(a.riskLevel) - riskLevelOrder(b.riskLevel));

  const riskCounts: { level: RiskLevel; count: number; color: string }[] = [
    { level: 'CRITICAL', count: critical, color: 'var(--risk-critical)' },
    { level: 'HIGH', count: high, color: 'var(--risk-high)' },
    { level: 'MODERATE', count: moderate, color: 'var(--risk-moderate)' },
    { level: 'LOW', count: low, color: 'var(--risk-low)' },
  ];

  // Round Mode
  if (state.isRoundMode) {
    return <RoundModeView patients={sorted} dispatch={dispatch} state={state} />;
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Demo buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <button className="btn-primary btn-sm" onClick={() => dispatch({ type: 'RUN_DETERIORATION_DEMO' })}>
          <IconZap size={14} /> Run Early Deterioration Demo
        </button>
        <button className="btn-secondary btn-sm" onClick={() => {
          dispatch({ type: 'SET_PAGE', page: 'simulation' });
        }}>
          <IconSimulation size={14} /> Live ICU Simulation
        </button>
        <button className="btn-secondary btn-sm" onClick={() => dispatch({ type: 'TOGGLE_ROUND_MODE' })}>
          📋 Enter Round Mode
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 24 }}>
        <div className="kpi-card kpi-card-cyan">
          <div className="stat-label">Total Patients</div>
          <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>{patients.length}</div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>{state.icuName}</div>
        </div>
        <div className="kpi-card kpi-card-orange">
          <div className="stat-label">High Risk</div>
          <div className="stat-value" style={{ color: 'var(--risk-high)' }}>{high}</div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>Requiring attention</div>
        </div>
        <div className="kpi-card kpi-card-red">
          <div className="stat-label">Critical</div>
          <div className="stat-value" style={{ color: 'var(--risk-critical)' }}>{critical}</div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>Immediate review</div>
        </div>
        <div className="kpi-card kpi-card-amber">
          <div className="stat-label">Active Alerts</div>
          <div className="stat-value" style={{ color: 'var(--risk-moderate)' }}>{alerts.filter(a => a.status === 'ACTIVE').length}</div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>Pending review</div>
        </div>
      </div>

      {/* Risk Distribution + ICU Heatmap */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginBottom: 24 }}>
        {/* Risk Distribution */}
        <div className="glass-card-static" style={{ padding: 20 }}>
          <div className="section-title">ICU Risk Overview</div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            {riskCounts.map(r => (
              <div key={r.level} style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: r.color, fontFamily: 'var(--font-mono)' }}>
                  {r.count}
                </div>
                <div style={{ fontSize: '0.55rem', fontWeight: 600, color: r.color, letterSpacing: '0.05em', opacity: 0.8 }}>
                  {r.level}
                </div>
              </div>
            ))}
          </div>
          {/* Risk bar */}
          <div style={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', gap: 2 }}>
            {riskCounts.map(r => (
              <div key={r.level} style={{
                flex: r.count,
                background: r.color,
                transition: 'flex 0.5s ease',
                minWidth: r.count > 0 ? 4 : 0,
              }} />
            ))}
          </div>
        </div>

        {/* ICU Heatmap */}
        <div className="glass-card-static" style={{ padding: 20 }}>
          <div className="section-title">ICU Bed Map — {state.icuName}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
            {sorted.map(patient => (
              <div
                key={patient.id}
                className={`bed-cell bed-cell-${patient.riskLevel.toLowerCase()}`}
                onClick={() => dispatch({ type: 'SELECT_PATIENT', id: patient.id })}
              >
                <div style={{ fontSize: '0.65rem', fontWeight: 700, color: getRiskColor(patient.riskLevel) }}>
                  {patient.bed}
                </div>
                <div style={{ fontSize: '0.55rem', fontWeight: 600, color: getRiskColor(patient.riskLevel), opacity: 0.8 }}>
                  {patient.riskLevel}
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: getRiskColor(patient.riskLevel), fontFamily: 'var(--font-mono)' }}>
                  {patient.riskScore}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alert Quality */}
      <div className="glass-card-static" style={{ padding: 16, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div className="section-title" style={{ marginBottom: 4 }}>Alert Quality — Smart Prioritization</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              Prioritized alerts reduce unnecessary notification noise
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            {[
              { label: 'Today', value: alerts.length, color: 'var(--text-primary)' },
              { label: 'Critical', value: alerts.filter(a => a.severity === 'CRITICAL').length, color: 'var(--risk-critical)' },
              { label: 'High', value: alerts.filter(a => a.severity === 'HIGH').length, color: 'var(--risk-high)' },
              { label: 'Watch', value: alerts.filter(a => a.severity === 'WATCH').length, color: 'var(--risk-moderate)' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: s.color, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
                <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Priority Queue */}
      <div className="section-title">Live ICU Priority Queue</div>
      <div style={{ display: 'grid', gap: 12 }}>
        {sorted.map((patient, i) => (
          <PatientCard key={patient.id} patient={patient} dispatch={dispatch} index={i} />
        ))}
      </div>
    </div>
  );
}

// ============================================================
// PATIENT CARD
// ============================================================

function PatientCard({ patient, dispatch, index }: { patient: Patient; dispatch: any; index: number }) {
  const riskColor = getRiskColor(patient.riskLevel);
  const v = patient.currentVitals;

  return (
    <div
      className={`glass-card`}
      style={{
        padding: '16px 20px',
        borderLeftWidth: 3,
        borderLeftStyle: 'solid',
        borderLeftColor: riskColor,
        cursor: 'pointer',
        animationDelay: `${index * 0.05}s`,
        ...(patient.riskLevel === 'CRITICAL' ? { boxShadow: `var(--shadow-critical)`, borderColor: 'rgba(239,68,68,0.2)' } : {}),
      }}
      onClick={() => dispatch({ type: 'SELECT_PATIENT', id: patient.id })}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        {/* Patient Info */}
        <div style={{ flex: 1, minWidth: 120 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', background: 'var(--bg-elevated)', padding: '2px 8px', borderRadius: 4 }}>
              {patient.bed}
            </span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {patient.id}
            </span>
            <span className={`risk-badge risk-badge-${patient.riskLevel.toLowerCase()}`}>
              {patient.riskLevel}
              {patient.riskTrend === 'rising' && ' ↑'}
              {patient.riskTrend === 'falling' && ' ↓'}
            </span>
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            {patient.age}y {patient.sex === 'M' ? 'Male' : 'Female'} • {patient.diagnosis}
          </div>
        </div>

        {/* Risk Gauge (compact) */}
        <div style={{ flexShrink: 0 }}>
          <RiskGauge score={patient.riskScore} level={patient.riskLevel} size={72} showLabel={false} />
        </div>
      </div>

      {/* Vitals Row */}
      <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
        <VitalPill label="HR" value={`${v.heartRate}`} unit="bpm" trend={patient.riskTrend === 'rising' && v.heartRate > 100 ? 'up' : undefined} />
        <VitalPill label="BP" value={`${v.systolicBP}/${v.diastolicBP}`} trend={patient.riskTrend === 'rising' && v.systolicBP < 100 ? 'down' : undefined} />
        <VitalPill label="SpO₂" value={`${v.spO2}%`} trend={v.spO2 < 95 ? 'down' : undefined} />
        <VitalPill label="Temp" value={`${v.temperature}°C`} trend={v.temperature > 38 ? 'up' : undefined} />
        <VitalPill label="Lac" value={`${v.lactate}`} unit="mmol/L" trend={v.lactate > 2 ? 'up' : undefined} />
      </div>

      {/* Trend explanation */}
      {patient.riskTrend !== 'stable' && (
        <div style={{
          marginTop: 10, padding: '6px 10px',
          background: getRiskBgColor(patient.riskLevel),
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.65rem', color: riskColor, fontWeight: 500,
        }}>
          {patient.riskTrend === 'rising' ? '↑' : '↓'} Risk {patient.riskTrend} for {patient.trendDuration}
          {patient.contributors.length > 0 && (
            <span style={{ color: 'var(--text-secondary)', marginLeft: 8 }}>
              Primary: {patient.contributors.slice(0, 3).map(c => `${getTrendArrow(c.direction)} ${c.label}`).join(', ')}
            </span>
          )}
        </div>
      )}

      {/* Action */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
        <button className="btn-secondary btn-sm" onClick={(e) => {
          e.stopPropagation();
          dispatch({ type: 'SELECT_PATIENT', id: patient.id });
        }}>
          <IconEye size={13} /> View Patient
        </button>
      </div>
    </div>
  );
}

function VitalPill({ label, value, unit, trend }: { label: string; value: string; unit?: string; trend?: 'up' | 'down' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 4,
      padding: '3px 8px', background: 'var(--bg-elevated)', borderRadius: 6,
      fontSize: '0.7rem',
    }}>
      <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.6rem' }}>{label}</span>
      <span style={{
        fontWeight: 700, fontFamily: 'var(--font-mono)',
        color: trend ? (trend === 'up' ? 'var(--risk-high)' : 'var(--risk-high)') : 'var(--text-primary)',
      }}>
        {value}
      </span>
      {trend === 'up' && <IconArrowUp size={10} color="var(--risk-high)" />}
      {trend === 'down' && <IconArrowDown size={10} color="var(--risk-high)" />}
    </div>
  );
}

// ============================================================
// ROUND MODE VIEW (Mobile-First)
// ============================================================

function RoundModeView({ patients, dispatch, state }: { patients: Patient[]; dispatch: any; state: any }) {
  const critical = patients.filter(p => p.riskLevel === 'CRITICAL').length;
  const high = patients.filter(p => p.riskLevel === 'HIGH').length;
  const attention = critical + high;

  return (
    <div style={{ maxWidth: 500, margin: '0 auto' }}>
      {/* Round Mode Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(6,182,212,0.1), rgba(56,189,248,0.05))',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--radius-xl)',
        padding: '20px 16px',
        marginBottom: 16,
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '0.6rem', fontWeight: 700, color: 'var(--accent-primary)', letterSpacing: '0.1em', marginBottom: 4 }}>
          ROUND MODE
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          {state.icuName} • {patients.length} Patients
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 12 }}>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--risk-critical)', fontFamily: 'var(--font-mono)' }}>{critical}</div>
            <div style={{ fontSize: '0.55rem', color: 'var(--risk-critical)', fontWeight: 600 }}>CRITICAL</div>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--risk-high)', fontFamily: 'var(--font-mono)' }}>{high}</div>
            <div style={{ fontSize: '0.55rem', color: 'var(--risk-high)', fontWeight: 600 }}>HIGH</div>
          </div>
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--risk-moderate)', fontFamily: 'var(--font-mono)' }}>{attention}</div>
            <div style={{ fontSize: '0.55rem', color: 'var(--risk-moderate)', fontWeight: 600 }}>ATTENTION</div>
          </div>
        </div>
      </div>

      {/* Round Cards */}
      {patients.map(patient => {
        const riskColor = getRiskColor(patient.riskLevel);
        const v = patient.currentVitals;
        return (
          <div
            key={patient.id}
            className={`round-card ${patient.riskLevel === 'CRITICAL' ? 'round-card-critical' : patient.riskLevel === 'HIGH' ? 'round-card-high' : ''}`}
            onClick={() => dispatch({ type: 'SELECT_PATIENT', id: patient.id })}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{patient.id}</span>
                  <span className={`risk-badge risk-badge-${patient.riskLevel.toLowerCase()}`}>
                    {patient.riskLevel}
                  </span>
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {patient.bed} • {patient.age}y {patient.sex === 'M' ? 'M' : 'F'}
                </div>
              </div>
              <RiskGauge score={patient.riskScore} level={patient.riskLevel} size={64} showLabel={false} />
            </div>

            {/* Vital grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 12 }}>
              <RoundVital label="HR" value={v.heartRate} unit="bpm" abnormal={v.heartRate > 100} />
              <RoundVital label="BP" value={`${v.systolicBP}/${v.diastolicBP}`} abnormal={v.systolicBP < 100} />
              <RoundVital label="SpO₂" value={`${v.spO2}%`} abnormal={v.spO2 < 95} />
            </div>

            {patient.riskTrend !== 'stable' && (
              <div style={{
                marginTop: 8, fontSize: '0.65rem', color: riskColor, fontWeight: 500,
                padding: '4px 8px', background: getRiskBgColor(patient.riskLevel), borderRadius: 6,
              }}>
                Risk {patient.riskTrend}
              </div>
            )}

            {/* Touch-friendly buttons */}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}
                onClick={(e) => { e.stopPropagation(); dispatch({ type: 'SELECT_PATIENT', id: patient.id }); }}>
                Open
              </button>
              {patient.alertState && (
                <button className="btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    const alert = state.alerts.find((a: any) => a.patientId === patient.id);
                    if (alert) dispatch({ type: 'ACKNOWLEDGE_ALERT', alertId: alert.id });
                  }}>
                  Acknowledge
                </button>
              )}
            </div>
          </div>
        );
      })}

      <div style={{ height: 20 }} />
    </div>
  );
}

function RoundVital({ label, value, unit, abnormal }: { label: string; value: string | number; unit?: string; abnormal?: boolean }) {
  return (
    <div style={{
      padding: '6px 8px', background: abnormal ? 'rgba(239,68,68,0.08)' : 'var(--bg-elevated)',
      borderRadius: 6, textAlign: 'center',
      border: abnormal ? '1px solid rgba(239,68,68,0.2)' : '1px solid transparent',
    }}>
      <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: abnormal ? 'var(--risk-high)' : 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
        {value}
      </div>
    </div>
  );
}
