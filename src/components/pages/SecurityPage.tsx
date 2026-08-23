'use client';
// ============================================================
// SEPSISENSE AI — Security Page
// ============================================================

import React from 'react';
import { IconSecurity, IconCheck } from '../Icons';

export default function SecurityPage() {
  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 4 }}>Security & Privacy</h2>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Conceptual security framework for the Sepsisense AI platform
        </p>
      </div>

      <div style={{
        padding: 16, background: 'rgba(249,115,22,0.06)', 
        border: '1px solid rgba(249,115,22,0.15)', borderRadius: 'var(--radius-sm)',
        fontSize: '0.65rem', color: 'rgba(249,115,22,0.8)', marginBottom: 24, textAlign: 'center'
      }}>
        <strong>Prototype Environment</strong> — This hackathon MVP is not production-certified for PHI. Simulated, anonymized data is used exclusively.
      </div>

      <div style={{ display: 'grid', gap: 16 }}>
        {[
          { title: 'Data Privacy', desc: 'Patient identifiable information (PII/PHI) is scrubbed before analysis. The system operates on numerical vital series and medical record numbers only.' },
          { title: 'Encrypted Transport', desc: 'All data in transit is conceptually secured via TLS 1.3 encryption. Data at rest is encrypted via AES-256.' },
          { title: 'Role-Based Access', desc: 'Strict access control matrices. Nurses view unit-level dashboards; attending physicians have escalation override capabilities.' },
          { title: 'Local Hospital Deployment', desc: 'Designed for on-premise or dedicated VPC deployment within the hospital network to maintain strict data sovereignty.' },
          { title: 'Immutable Audit Trail', desc: 'Every AI prediction, user acknowledgement, and escalation is cryptographically logged for clinical accountability and retrospective review.' }
        ].map((item, i) => (
          <div key={i} className="glass-card-static" style={{ padding: '16px 20px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ color: 'var(--risk-low)', marginTop: 2 }}><IconCheck size={16} /></div>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{item.title}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
