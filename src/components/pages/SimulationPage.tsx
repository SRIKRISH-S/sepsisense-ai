'use client';
// ============================================================
// SEPSISENSE AI — Live Simulation Page
// ============================================================

import React from 'react';
import { useApp } from '@/lib/store';
import { getRiskColor } from '@/lib/risk-engine';
import { riskLevelOrder } from '@/lib/utils';
import RiskGauge from '../RiskGauge';
import { RiskTimeline } from '../Charts';
import { IconSimulation, IconPause, IconRefresh } from '../Icons';

export default function SimulationPage() {
  const { state, dispatch } = useApp();
  const { simulation, patients } = state;
  const sorted = [...patients].sort((a, b) => riskLevelOrder(a.riskLevel) - riskLevelOrder(b.riskLevel));
  const criticalPatients = patients.filter(p => p.riskLevel === 'CRITICAL' || p.riskLevel === 'HIGH');

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Live ICU Simulation</h2>
          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
            Watch patient deterioration patterns unfold in real-time
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {simulation.isRunning && (
            <div className="live-indicator">
              <span className="live-dot" />
              LIVE
            </div>
          )}
          <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
            Tick: {simulation.currentTick}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="glass-card-static" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!simulation.isRunning ? (
              <button className="btn-primary" onClick={() => dispatch({ type: 'START_SIMULATION' })}>
                <IconSimulation size={16} /> Start Simulation
              </button>
            ) : (
              <button className="btn-secondary" onClick={() => dispatch({ type: 'PAUSE_SIMULATION' })}>
                <IconPause size={16} /> {simulation.isPaused ? 'Resume' : 'Pause'}
              </button>
            )}
            <button className="btn-ghost" onClick={() => dispatch({ type: 'RESET_SIMULATION' })}>
              <IconRefresh size={16} /> Reset
            </button>
          </div>

          {/* Speed Controls */}
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginRight: 4 }}>Speed:</span>
            {[1, 5, 20].map(speed => (
              <button
                key={speed}
                className={simulation.speed === speed ? 'btn-primary btn-sm' : 'btn-ghost btn-sm'}
                onClick={() => dispatch({ type: 'SET_SIMULATION_SPEED', speed })}
                style={{ minWidth: 40, justifyContent: 'center' }}
              >
                ×{speed}
              </button>
            ))}
          </div>
        </div>

        {simulation.isRunning && !simulation.isPaused && (
          <div style={{
            marginTop: 10, padding: '6px 12px', borderRadius: 'var(--radius-sm)',
            background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.15)',
            fontSize: '0.65rem', color: 'var(--risk-low)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span className="live-dot" />
            AI Analysis Running — Updating every {Math.round(3 / simulation.speed)}s simulated interval
          </div>
        )}
      </div>

      {/* Hero Demo Button */}
      <div className="glass-card" style={{
        padding: 20, marginBottom: 16, textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(6,182,212,0.08), rgba(56,189,248,0.04))',
        borderColor: 'var(--border-accent)',
      }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent-primary)', letterSpacing: '0.05em', marginBottom: 6 }}>
          HERO DEMO SCENARIO
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
          Watch a patient gradually deteriorate from stable → moderate → high → critical
        </div>
        <button className="btn-primary" onClick={() => dispatch({ type: 'RUN_DETERIORATION_DEMO' })}>
          ▶ Run Early Deterioration Demo
        </button>
      </div>

      {/* High Risk Patient Monitor */}
      {criticalPatients.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div className="section-title">Patients Under Active Monitoring</div>
          <div style={{ display: 'grid', gap: 10 }}>
            {criticalPatients.slice(0, 3).map(patient => (
              <div key={patient.id} className="glass-card-static" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div>
                    <span style={{ fontSize: '0.9rem', fontWeight: 800 }}>{patient.id}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: 6 }}>{patient.bed}</span>
                    <span className={`risk-badge risk-badge-${patient.riskLevel.toLowerCase()}`} style={{ marginLeft: 8 }}>
                      {patient.riskLevel}
                    </span>
                  </div>
                  <RiskGauge score={patient.riskScore} level={patient.riskLevel} size={60} showLabel={false} />
                </div>
                <RiskTimeline riskHistory={patient.riskHistory} height={120} />
                <button className="btn-secondary btn-sm" style={{ marginTop: 8 }}
                  onClick={() => dispatch({ type: 'SELECT_PATIENT', id: patient.id })}>
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Patients Grid */}
      <div className="section-title">All Patient Risk Levels</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
        {sorted.map(patient => (
          <div key={patient.id} className="glass-card" style={{
            padding: 12, textAlign: 'center', cursor: 'pointer',
          }} onClick={() => dispatch({ type: 'SELECT_PATIENT', id: patient.id })}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-primary)' }}>{patient.id}</div>
            <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>{patient.bed}</div>
            <RiskGauge score={patient.riskScore} level={patient.riskLevel} size={56} showLabel={false} />
            <span className={`risk-badge risk-badge-${patient.riskLevel.toLowerCase()}`} style={{ marginTop: 4 }}>
              {patient.riskLevel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
