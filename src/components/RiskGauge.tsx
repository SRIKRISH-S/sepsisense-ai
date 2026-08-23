'use client';
// ============================================================
// SEPSISENSE AI — Risk Score Gauge Component
// Animated circular gauge with risk-level coloring
// ============================================================

import React, { useEffect, useState } from 'react';
import { RiskLevel } from '@/lib/types';
import { getRiskColor } from '@/lib/risk-engine';

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
  size?: number;
  showLabel?: boolean;
}

export default function RiskGauge({ score, level, size = 120, showLabel = true }: RiskGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const color = getRiskColor(level);
  
  useEffect(() => {
    const duration = 800;
    const start = animatedScore;
    const diff = score - start;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setAnimatedScore(Math.round(start + diff * eased));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [score]);
  
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;
  
  return (
    <div className="risk-gauge" style={{ width: size, height: size }}>
      <svg className="risk-gauge-circle" width={size} height={size}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.1)"
          strokeWidth="8"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1), stroke 0.3s ease' }}
        />
        {/* Glow effect */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            filter: `drop-shadow(0 0 6px ${color})`,
            opacity: 0.4,
            transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </svg>
      <div style={{ textAlign: 'center' }}>
        <div className="risk-gauge-value" style={{ color, fontSize: size > 100 ? '2.2rem' : '1.5rem' }}>
          {animatedScore}
        </div>
        {showLabel && (
          <div style={{
            fontSize: size > 100 ? '0.6rem' : '0.5rem',
            fontWeight: 700,
            letterSpacing: '0.1em',
            color,
            marginTop: 2,
          }}>
            {level}
          </div>
        )}
      </div>
    </div>
  );
}
