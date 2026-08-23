'use client';
// ============================================================
// SEPSISENSE AI — Audit Log Page
// ============================================================

import React from 'react';
import { useApp } from '@/lib/store';
import { formatTime, formatDateTime } from '@/lib/utils';
import { getRiskColor } from '@/lib/risk-engine';

export default function AuditLogPage() {
  const { state } = useApp();
  const { auditLog } = state;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Audit Log</h2>
          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Traceable record of all system events and clinical actions</p>
        </div>
        <button className="btn-secondary btn-sm" style={{ padding: '6px 12px' }}>
          Export CSV
        </button>
      </div>

      <div className="glass-card-static" style={{ overflow: 'hidden' }}>
        <div style={{
          display: 'grid', gridTemplateColumns: '100px 90px 1fr 100px',
          padding: '10px 16px', background: 'var(--bg-elevated)',
          fontSize: '0.6rem', fontWeight: 700, color: 'var(--text-muted)',
          letterSpacing: '0.05em', textTransform: 'uppercase',
          borderBottom: '1px solid var(--border-subtle)'
        }}>
          <span>Timestamp</span>
          <span>Patient</span>
          <span>Event</span>
          <span>Status</span>
        </div>

        {auditLog.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            No events recorded.
          </div>
        ) : (
          <div style={{ maxHeight: '65vh', overflowY: 'auto' }}>
            {auditLog.map((event, i) => (
              <div key={event.id} style={{
                display: 'grid', gridTemplateColumns: '100px 90px 1fr 100px', gap: 8,
                padding: '12px 16px', alignItems: 'center',
                borderBottom: i < auditLog.length - 1 ? '1px solid var(--border-subtle)' : 'none',
              }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  {formatTime(event.timestamp)}
                  <div style={{ fontSize: '0.55rem', opacity: 0.7 }}>{formatDateTime(event.timestamp).split(',')[0]}</div>
                </div>
                
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {event.patientId}
                </div>
                
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {event.event}
                    {event.riskScore && (
                      <span style={{ 
                        marginLeft: 8, fontSize: '0.7rem', fontWeight: 700, fontFamily: 'var(--font-mono)',
                        color: event.alertSeverity ? getRiskColor(event.alertSeverity === 'WATCH' ? 'MODERATE' : event.alertSeverity as any) : 'var(--text-primary)' 
                      }}>
                        {event.riskScore}
                      </span>
                    )}
                  </div>
                  {event.user && (
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      By: {event.user}
                    </div>
                  )}
                </div>
                
                <div>
                  <span style={{ 
                    fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.05em',
                    padding: '2px 6px', borderRadius: 10,
                    background: event.status === 'COMPLETED' ? 'rgba(34,197,94,0.1)' : 
                                event.status === 'ACTIVE' ? 'rgba(239,68,68,0.1)' : 'rgba(234,179,8,0.1)',
                    color: event.status === 'COMPLETED' ? 'var(--risk-low)' : 
                           event.status === 'ACTIVE' ? 'var(--risk-critical)' : 'var(--risk-moderate)'
                  }}>
                    {event.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
