'use client';
// ============================================================
// SEPSISENSE AI — Landing Page
// Premium entry experience with animated visualization
// ============================================================

import React, { useEffect, useState } from 'react';
import { useApp } from '@/lib/store';
import { IconActivity, IconArrowRight, IconArchitecture } from '../Icons';

export default function LandingPage() {
  const { dispatch } = useApp();
  const [visible, setVisible] = useState(false);
  const [particles, setParticles] = useState<{ x: number; y: number; delay: number; size: number }[]>([]);
  
  useEffect(() => {
    setVisible(true);
    // Generate signal particles
    const p = Array.from({ length: 20 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 3,
      size: Math.random() * 3 + 1,
    }));
    setParticles(p);
  }, []);
  
  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Background */}
      <div className="landing-bg" />
      <div className="landing-grid" />
      
      {/* Animated signal particles */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
        {particles.map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              borderRadius: '50%',
              background: 'var(--accent-primary)',
              opacity: 0,
              animation: `floatParticle ${3 + p.delay}s ease-in-out ${p.delay}s infinite`,
            }}
          />
        ))}
        <style>{`
          @keyframes floatParticle {
            0%, 100% { opacity: 0; transform: translateY(0); }
            50% { opacity: 0.6; transform: translateY(-20px); }
          }
        `}</style>
      </div>
      
      {/* Signal flow visualization */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        width: 400, height: 400, pointerEvents: 'none', zIndex: 1,
      }}>
        {[0, 1, 2].map(i => (
          <div
            key={i}
            style={{
              position: 'absolute', inset: `${20 + i * 30}px`,
              border: '1px solid rgba(6, 182, 212, 0.06)',
              borderRadius: '50%',
              animation: `pulseRing ${4 + i}s ease-in-out ${i * 0.5}s infinite`,
            }}
          />
        ))}
        <style>{`
          @keyframes pulseRing {
            0%, 100% { transform: scale(1); opacity: 0.3; }
            50% { transform: scale(1.05); opacity: 0.8; }
          }
        `}</style>
      </div>
      
      {/* Content */}
      <div style={{
        position: 'relative', zIndex: 10,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', padding: '40px 20px', textAlign: 'center',
      }}>
        {/* Logo */}
        <div style={{
          opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: 18, margin: '0 auto 24px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 40px rgba(6,182,212,0.3), 0 0 80px rgba(6,182,212,0.15)',
          }}>
            <IconActivity size={36} color="white" />
          </div>
        </div>
        
        {/* Title */}
        <div style={{
          opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.1s',
        }}>
          <h1 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 900,
            letterSpacing: '-0.03em',
            background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--accent-primary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            lineHeight: 1.1,
            marginBottom: 8,
          }}>
            SepsiSense AI
          </h1>
          <p style={{
            fontSize: 'clamp(1rem, 2.5vw, 1.4rem)',
            fontWeight: 400,
            color: 'var(--text-secondary)',
            maxWidth: 500,
            lineHeight: 1.4,
          }}>
            Predicting Sepsis Before It Turns Fatal
          </p>
        </div>
        
        {/* Subtitle */}
        <div style={{
          opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.2s',
          marginTop: 16, marginBottom: 40,
        }}>
          <p style={{
            fontSize: 'clamp(0.75rem, 1.5vw, 0.9rem)',
            color: 'var(--text-muted)',
            maxWidth: 440,
            lineHeight: 1.6,
          }}>
            AI-powered early deterioration intelligence for ICU teams. 
            Trend-based risk analysis with explainable alerts.
          </p>
        </div>
        
        {/* Buttons */}
        <div style={{
          display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center',
          opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.3s',
        }}>
          <button
            className="btn-primary btn-lg"
            onClick={() => dispatch({ type: 'SET_PAGE', page: 'dashboard' })}
            style={{ minWidth: 220, justifyContent: 'center', fontSize: '0.95rem' }}
          >
            Enter ICU Dashboard <IconArrowRight size={18} />
          </button>
          
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              className="btn-secondary"
              onClick={() => {
                dispatch({ type: 'SET_PAGE', page: 'dashboard' });
                dispatch({ type: 'RUN_DETERIORATION_DEMO' });
              }}
            >
              ▶ Run Live Demo
            </button>
            
            <button
              className="btn-ghost"
              onClick={() => dispatch({ type: 'SET_PAGE', page: 'architecture' })}
              style={{ color: 'var(--text-secondary)' }}
            >
              <IconArchitecture size={16} /> System Architecture
            </button>
          </div>
        </div>
        
        {/* Feature highlights */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 12,
          marginTop: 48,
          maxWidth: 600,
          width: '100%',
          opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1) 0.5s',
        }}>
          {[
            { icon: '📈', label: 'Trend Intelligence' },
            { icon: '🧠', label: 'Explainable Risk' },
            { icon: '🔔', label: 'Smart Alerts' },
            { icon: '📱', label: 'Phone-First' },
          ].map((f, i) => (
            <div key={i} style={{
              padding: '14px 12px',
              background: 'var(--glass-bg)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '1.3rem', marginBottom: 4 }}>{f.icon}</div>
              <div style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.03em' }}>
                {f.label}
              </div>
            </div>
          ))}
        </div>
        
        {/* Disclaimer */}
        <div style={{
          marginTop: 40,
          opacity: visible ? 1 : 0,
          transition: 'opacity 0.8s ease 0.7s',
        }}>
          <div className="sim-badge">
            <span className="sim-badge-dot" />
            Hackathon MVP — Simulated Data Only
          </div>
          <p style={{ fontSize: '0.55rem', color: 'var(--text-muted)', marginTop: 8, maxWidth: 400 }}>
            Clinical Decision Support Tool — Not a Diagnostic System. 
            Not for clinical diagnosis or treatment.
          </p>
        </div>
      </div>
    </div>
  );
}
