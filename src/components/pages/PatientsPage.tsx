'use client';
// ============================================================
// SEPSISENSE AI — Patients List Page
// ============================================================

import React from 'react';
import { useApp } from '@/lib/store';
import { getRiskColor, getRiskBgColor } from '@/lib/risk-engine';
import { riskLevelOrder, getTrendArrow } from '@/lib/utils';
import RiskGauge from '../RiskGauge';
import { IconEye } from '../Icons';

export default function PatientsPage() {
  const { state, dispatch } = useApp();
  const sorted = [...state.patients].sort((a, b) => riskLevelOrder(a.riskLevel) - riskLevelOrder(b.riskLevel));

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>Patient Monitor</h2>
          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{state.icuName} • {state.patients.length} patients</p>
        </div>
        <div className="sim-badge">
          <span className="sim-badge-dot" />
          Simulated Data
        </div>
      </div>

      {/* Table-like list */}
      <div className="glass-card-static" style={{ overflow: 'hidden' }}>
        {/* Header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '80px 60px 1fr 80px 100px 80px',
          padding: '10px 16px', background: 'var(--bg-elevated)',
          fontSize: '0.6rem', fontWeight: 700, color: 'var(--text-muted)',
          letterSpacing: '0.05em', textTransform: 'uppercase',
        }} className="hide-mobile">
          <span>Patient</span>
          <span>Bed</span>
          <span>Diagnosis</span>
          <span>Risk</span>
          <span>Level</span>
          <span>Action</span>
        </div>

        {sorted.map((patient, i) => {
          const riskColor = getRiskColor(patient.riskLevel);
          return (
            <div
              key={patient.id}
              style={{
                display: 'grid', gridTemplateColumns: '80px 60px 1fr 80px 100px 80px',
                padding: '12px 16px', alignItems: 'center',
                borderBottom: i < sorted.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                cursor: 'pointer', transition: 'background 0.2s',
              }}
              className="hide-mobile"
              onClick={() => dispatch({ type: 'SELECT_PATIENT', id: patient.id })}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--bg-card-hover)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
            >
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>{patient.id}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>{patient.bed}</span>
              <div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{patient.diagnosis}</div>
                <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>{patient.age}y {patient.sex === 'M' ? 'Male' : 'Female'}</div>
              </div>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: riskColor, fontFamily: 'var(--font-mono)' }}>
                {patient.riskScore}
              </span>
              <span className={`risk-badge risk-badge-${patient.riskLevel.toLowerCase()}`}>
                {patient.riskLevel} {patient.riskTrend !== 'stable' ? getTrendArrow(patient.riskTrend) : ''}
              </span>
              <button className="btn-secondary btn-sm" onClick={(e) => {
                e.stopPropagation();
                dispatch({ type: 'SELECT_PATIENT', id: patient.id });
              }}>
                <IconEye size={12} />
              </button>
            </div>
          );
        })}

        {/* Mobile cards */}
        <div className="hide-desktop" style={{ padding: 8 }}>
          {sorted.map(patient => {
            const riskColor = getRiskColor(patient.riskLevel);
            return (
              <div key={patient.id} style={{
                padding: '12px', marginBottom: 6, borderRadius: 'var(--radius-md)',
                background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                cursor: 'pointer',
              }} onClick={() => dispatch({ type: 'SELECT_PATIENT', id: patient.id })}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{patient.id}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: 6 }}>{patient.bed}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '1.2rem', fontWeight: 800, color: riskColor, fontFamily: 'var(--font-mono)' }}>
                      {patient.riskScore}
                    </span>
                    <span className={`risk-badge risk-badge-${patient.riskLevel.toLowerCase()}`}>{patient.riskLevel}</span>
                  </div>
                </div>
                <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>{patient.diagnosis}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
