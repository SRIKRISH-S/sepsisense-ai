'use client';
// ============================================================
// SEPSISENSE AI — Alerts Page
// ============================================================

import React from 'react';
import { useApp } from '@/lib/store';
import { getRiskColor } from '@/lib/risk-engine';
import { timeAgo, getTrendArrow } from '@/lib/utils';
import { IconCheck, IconAlertTriangle, IconEye } from '../Icons';

export default function AlertsPage() {
  const { state, dispatch } = useApp();
  const { alerts } = state;

  const active = alerts.filter(a => a.status === 'ACTIVE');
  const acknowledged = alerts.filter(a => a.status === 'ACKNOWLEDGED');
  const escalated = alerts.filter(a => a.status === 'ESCALATED');

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Alert Center</h2>
          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Smart prioritized alerts — clinical review recommended</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {[
            { label: 'Active', count: active.length, color: 'var(--risk-critical)' },
            { label: 'Ack\'d', count: acknowledged.length, color: 'var(--risk-moderate)' },
            { label: 'Escalated', count: escalated.length, color: 'var(--risk-high)' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color, fontFamily: 'var(--font-mono)' }}>{s.count}</div>
              <div style={{ fontSize: '0.5rem', color: 'var(--text-muted)', fontWeight: 600 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="glass-card-static" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>✓</div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>No active critical alerts</div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 4 }}>ICU is currently stable. Last analysis completed successfully.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {alerts.map(alert => {
            const severityColor = alert.severity === 'CRITICAL' ? 'var(--risk-critical)' : alert.severity === 'HIGH' ? 'var(--risk-high)' : 'var(--risk-moderate)';
            return (
              <div key={alert.id} className="glass-card" style={{
                padding: '16px 20px',
                borderLeft: `3px solid ${severityColor}`,
                ...(alert.severity === 'CRITICAL' && alert.status === 'ACTIVE' ? { boxShadow: 'var(--shadow-critical)' } : {}),
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`risk-badge risk-badge-${alert.severity === 'CRITICAL' ? 'critical' : alert.severity === 'HIGH' ? 'high' : 'moderate'}`}>
                      {alert.severity} ALERT
                    </span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>{alert.patientId}</span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{alert.bed}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 800, color: severityColor, fontFamily: 'var(--font-mono)' }}>
                      {alert.riskScore}
                    </span>
                    <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{timeAgo(alert.timestamp)}</span>
                  </div>
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 8 }}>
                  {alert.trigger}
                </div>

                {/* Contributors */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  {alert.contributors.map((c, i) => (
                    <span key={i} style={{
                      fontSize: '0.6rem', padding: '2px 8px', borderRadius: 12,
                      background: 'var(--bg-elevated)', color: 'var(--text-secondary)',
                      border: '1px solid var(--border-subtle)',
                    }}>
                      {getTrendArrow(c.direction)} {c.label}
                    </span>
                  ))}
                </div>

                {/* Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                    Status: <strong style={{ color: 'var(--text-primary)' }}>{alert.status}</strong>
                    {alert.acknowledgedBy && ` by ${alert.acknowledgedBy}`}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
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
                        <IconAlertTriangle size={12} /> Escalate
                      </button>
                    )}
                    <button className="btn-ghost btn-sm" onClick={() => dispatch({ type: 'SELECT_PATIENT', id: alert.patientId })}>
                      <IconEye size={12} /> View
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Safety note */}
      <div style={{
        marginTop: 16, padding: 10,
        background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-sm)', fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center',
      }}>
        All alerts are advisory. Clinical review recommended. Do not use for treatment decisions.
      </div>
    </div>
  );
}
