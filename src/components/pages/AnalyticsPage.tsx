'use client';
// ============================================================
// SEPSISENSE AI — Analytics Page
// ============================================================

import React from 'react';
import { useApp } from '@/lib/store';
import { SimpleBarChart } from '../Charts';

export default function AnalyticsPage() {
  const { state } = useApp();
  const { patients, alerts } = state;

  const riskData = [
    { name: 'Low', value: patients.filter(p => p.riskLevel === 'LOW').length, color: 'var(--risk-low)' },
    { name: 'Moderate', value: patients.filter(p => p.riskLevel === 'MODERATE').length, color: 'var(--risk-moderate)' },
    { name: 'High', value: patients.filter(p => p.riskLevel === 'HIGH').length, color: 'var(--risk-high)' },
    { name: 'Critical', value: patients.filter(p => p.riskLevel === 'CRITICAL').length, color: 'var(--risk-critical)' },
  ];

  const alertData = [
    { name: 'Watch', value: alerts.filter(a => a.severity === 'WATCH').length, color: 'var(--risk-moderate)' },
    { name: 'High', value: alerts.filter(a => a.severity === 'HIGH').length, color: 'var(--risk-high)' },
    { name: 'Critical', value: alerts.filter(a => a.severity === 'CRITICAL').length, color: 'var(--risk-critical)' },
  ];

  const trendData = [
    { name: 'Stable', value: patients.filter(p => p.riskTrend === 'stable').length, color: 'var(--text-muted)' },
    { name: 'Improving', value: patients.filter(p => p.riskTrend === 'falling').length, color: 'var(--risk-low)' },
    { name: 'Deteriorating', value: patients.filter(p => p.riskTrend === 'rising').length, color: 'var(--risk-high)' },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>ICU Analytics</h2>
          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Demo analytics based on current simulation data</p>
        </div>
        <div className="sim-badge">
          <span className="sim-badge-dot" />
          Demo Analytics
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, marginBottom: 16 }}>
        {/* Risk Distribution */}
        <div className="glass-card-static" style={{ padding: 20 }}>
          <div className="section-title">Risk Distribution</div>
          <SimpleBarChart data={riskData} height={180} />
        </div>

        {/* Alerts by Severity */}
        <div className="glass-card-static" style={{ padding: 20 }}>
          <div className="section-title">Alerts by Severity</div>
          <SimpleBarChart data={alertData} height={180} />
        </div>

        {/* Patient Deterioration Trends */}
        <div className="glass-card-static" style={{ padding: 20 }}>
          <div className="section-title">Patient Trajectories</div>
          <SimpleBarChart data={trendData} height={180} />
        </div>
      </div>

      <div className="glass-card-static" style={{ padding: 20 }}>
        <div className="section-title">Alert Response Metrics (Simulated)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
          <div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Average Response Time</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              2m 14s
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Alert Acknowledgement Rate</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              98.5%
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Escalation Rate</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              42.1%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
