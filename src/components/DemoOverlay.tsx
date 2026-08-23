'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useApp, DEMO_STAGES } from '@/lib/store';
import { IconArrowRight, IconSimulation, IconRefresh } from './Icons';

export default function DemoOverlay() {
  const { state, dispatch } = useApp();
  const [autoDemo, setAutoDemo] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const currentStage = DEMO_STAGES[state.demoStage - 1];
  
  useEffect(() => {
    if (autoDemo && state.demoStage < DEMO_STAGES.length) {
      timerRef.current = setTimeout(() => {
        dispatch({ type: 'NEXT_DEMO_STAGE' });
      }, 4000);
    }
    if (state.demoStage >= DEMO_STAGES.length) {
      setAutoDemo(false);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [autoDemo, state.demoStage, dispatch]);
  
  // Update the demo patient based on stage
  useEffect(() => {
    if (!currentStage || state.patients.length === 0) return;
    const demoPatient = state.patients.find(p => p.id === 'P-003');
    if (!demoPatient) return;
    
    const updatedPatient = {
      ...demoPatient,
      ...currentStage.patientState,
      currentVitals: {
        ...demoPatient.currentVitals,
        heartRate: 72 + (state.demoStage * 12),
        systolicBP: 125 - (state.demoStage * 9),
        diastolicBP: 80 - (state.demoStage * 5),
        spO2: 98 - (state.demoStage * 2),
        temperature: 36.8 + (state.demoStage * 0.5),
        lactate: 0.9 + (state.demoStage * 0.7),
      },
    };
    
    dispatch({ type: 'UPDATE_PATIENT', patient: updatedPatient as any });
  }, [state.demoStage]);
  
  if (!currentStage) return null;
  
  return (
    <div className="demo-overlay animate-slide-up">
      {/* Stage Indicator */}
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        {DEMO_STAGES.map((_, i) => (
          <div key={i} style={{
            width: state.demoStage >= i + 1 ? 20 : 8,
            height: 4,
            borderRadius: 2,
            background: state.demoStage >= i + 1 ? 'var(--accent-primary)' : 'var(--text-muted)',
            transition: 'all 0.3s ease',
          }} />
        ))}
      </div>
      
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: 2 }}>
          DEMO — Step {state.demoStage}/{DEMO_STAGES.length}
        </div>
        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          {currentStage.title}
        </div>
        <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: 2 }}>
          {currentStage.description}
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        {state.demoStage < DEMO_STAGES.length ? (
          <>
            <button
              className="btn-primary btn-sm"
              onClick={() => dispatch({ type: 'NEXT_DEMO_STAGE' })}
            >
              Next <IconArrowRight size={14} />
            </button>
            <button
              className={`btn-secondary btn-sm ${autoDemo ? 'active' : ''}`}
              onClick={() => setAutoDemo(!autoDemo)}
              style={autoDemo ? { background: 'var(--accent-subtle)', borderColor: 'var(--accent-primary)' } : {}}
            >
              {autoDemo ? '⏸ Pause' : '▶ Auto'}
            </button>
          </>
        ) : (
          <button className="btn-primary btn-sm" onClick={() => {
            dispatch({ type: 'SELECT_PATIENT', id: 'P-003' });
          }}>
            View Patient
          </button>
        )}
        <button
          className="btn-ghost btn-sm"
          onClick={() => dispatch({ type: 'RESET_DEMO' })}
          style={{ color: 'var(--text-muted)' }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
