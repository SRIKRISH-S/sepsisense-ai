'use client';
// ============================================================
// SEPSISENSE AI — Architecture Page
// ============================================================

import React from 'react';
import { IconArchitecture, IconSecurity, IconBrain, IconArrowRight, IconActivity } from '../Icons';

export default function ArchitecturePage() {
  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 4 }}>System Architecture</h2>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Conceptual design of the SepsiSense AI clinical intelligence platform
        </p>
      </div>

      {/* Main Flow */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
        
        {/* 1. Data Ingestion */}
        <div className="glass-card-static" style={{ padding: 20, display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ 
            width: 48, height: 48, borderRadius: 12, background: 'var(--bg-elevated)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 
          }}>
            <IconActivity size={24} color="var(--text-primary)" />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
              1. Secure Data Ingestion (Simulated)
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Continuous processing of timestamped vital signs (HR, BP, SpO₂, Temp) and laboratory results (Lactate, WBC). In a production environment, this integrates with the hospital EMR via HL7/FHIR.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}><span style={{ transform: 'rotate(90deg)', display: 'inline-block' }}><IconArrowRight size={20} color="var(--text-muted)" /></span></div>

        {/* 2. Risk Engine */}
        <div className="glass-card-static" style={{ padding: 20, display: 'flex', alignItems: 'flex-start', gap: 16, border: '1px solid var(--accent-primary)', boxShadow: '0 0 20px rgba(6,182,212,0.1)' }}>
          <div style={{ 
            width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            boxShadow: '0 4px 12px rgba(6,182,212,0.4)'
          }}>
            <IconBrain size={24} color="white" />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
              2. Time-Series Risk Engine
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Evaluates parameter deviations and detects sustained adverse trends. The current prototype uses a deterministic rules engine designed for explainability, built to be swapped with a validated time-series machine learning model (e.g., Bi-LSTM) in the future.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}><span style={{ transform: 'rotate(90deg)', display: 'inline-block' }}><IconArrowRight size={20} color="var(--text-muted)" /></span></div>

        {/* 3. Alerts */}
        <div className="glass-card-static" style={{ padding: 20, display: 'flex', alignItems: 'flex-start', gap: 16 }}>
          <div style={{ 
            width: 48, height: 48, borderRadius: 12, background: 'var(--bg-elevated)', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 
          }}>
            <IconArchitecture size={24} color="var(--risk-high)" />
          </div>
          <div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
              3. Smart Clinical Alerts
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Generates prioritized notifications to reduce alarm fatigue. Alerts include explainable contributing factors to assist clinician decision-making rather than black-box scores.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
