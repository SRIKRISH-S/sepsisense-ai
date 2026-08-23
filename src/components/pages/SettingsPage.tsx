'use client';
// ============================================================
// SEPSISENSE AI — Settings Page
// ============================================================

import React from 'react';
import { useApp } from '@/lib/store';
import { IconSettings } from '../Icons';

export default function SettingsPage() {
  const { state, dispatch } = useApp();

  return (
    <div style={{ maxWidth: 600, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
        <IconSettings size={20} color="var(--text-primary)" />
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>System Settings</h2>
          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Prototype configuration</p>
        </div>
      </div>

      <div className="glass-card-static" style={{ padding: 24, marginBottom: 16 }}>
        <div className="section-title">Clinical Configuration</div>
        
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
            Active ICU Unit
          </label>
          <select 
            value={state.icuName} 
            onChange={(e) => dispatch({ type: 'SET_ICU_NAME', name: e.target.value })}
            style={{ width: '100%', maxWidth: 300 }}
          >
            <option value="ICU-A">ICU-A (Medical)</option>
            <option value="ICU-B">ICU-B (Surgical)</option>
            <option value="NICU">NICU</option>
            <option value="CVICU">CVICU</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
            Alert Threshold (Risk Score)
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input 
              type="range" 
              min="30" max="90" step="5" 
              value={state.alertThreshold}
              onChange={(e) => dispatch({ type: 'SET_ALERT_THRESHOLD', threshold: parseInt(e.target.value) })}
              style={{ flex: 1, maxWidth: 200 }}
            />
            <span style={{ fontSize: '0.8rem', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
              {state.alertThreshold}
            </span>
          </div>
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 6 }}>
            Scores above this threshold will generate HIGH priority alerts.
          </div>
        </div>
      </div>

      <div className="glass-card-static" style={{ padding: 24 }}>
        <div className="section-title">Demo Controls</div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Live Simulation</div>
              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Generate continuous synthetic patient vitals</div>
            </div>
            <button 
              className={state.simulation.isRunning ? "btn-secondary btn-sm" : "btn-primary btn-sm"}
              onClick={() => {
                if (state.simulation.isRunning) dispatch({ type: 'PAUSE_SIMULATION' });
                else dispatch({ type: 'START_SIMULATION' });
              }}
            >
              {state.simulation.isRunning ? (state.simulation.isPaused ? 'Resume' : 'Pause') : 'Start'}
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Reset Data</div>
              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Restore original patient states</div>
            </div>
            <button 
              className="btn-ghost btn-sm"
              onClick={() => {
                dispatch({ type: 'RESET_SIMULATION' });
                dispatch({ type: 'ADD_TOAST', toast: { id: Date.now().toString(), message: 'System data reset to initial state', type: 'info' } });
              }}
            >
              Reset System
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
