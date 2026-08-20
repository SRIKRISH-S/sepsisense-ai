// ============================================================
// SEPSISENSE AI — Utility Functions
// ============================================================

import { RiskLevel } from './types';

export function formatTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  } catch {
    return '--:--';
  }
}

export function formatDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return '--';
  }
}

export function timeAgo(isoString: string): string {
  try {
    const now = new Date();
    const then = new Date(isoString);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ${diffMins % 60}m ago`;
    return `${diffDays}d ago`;
  } catch {
    return '--';
  }
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function riskLevelOrder(level: RiskLevel): number {
  switch (level) {
    case 'CRITICAL': return 0;
    case 'HIGH': return 1;
    case 'MODERATE': return 2;
    case 'LOW': return 3;
  }
}

export function getTrendArrow(direction: 'rising' | 'falling' | 'stable'): string {
  switch (direction) {
    case 'rising': return '↑';
    case 'falling': return '↓';
    case 'stable': return '→';
  }
}

export function getVitalDisplay(key: string, value: number): string {
  switch (key) {
    case 'heartRate': return `${value} bpm`;
    case 'systolicBP': return `${value} mmHg`;
    case 'diastolicBP': return `${value} mmHg`;
    case 'spO2': return `${value}%`;
    case 'temperature': return `${value}°C`;
    case 'lactate': return `${value} mmol/L`;
    case 'wbc': return `${value} ×10³/μL`;
    default: return `${value}`;
  }
}
