// ============================================================
// SEPSISENSE AI — Simulated Patient Data
// 12 realistic ICU patients with varied risk profiles
// ============================================================

import { Patient, Vitals, RiskSnapshot, RiskContributor, Alert, AuditEvent, AlertSeverity } from './types';
import { calculateRiskScore, getRiskLevel } from './risk-engine';

function generateTimestamp(hoursAgo: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hoursAgo);
  return d.toISOString();
}

function generateVitalHistory(baseVitals: Vitals, trend: 'stable' | 'deteriorating' | 'improving' | 'critical', points: number = 12): Vitals[] {
  const history: Vitals[] = [];
  
  for (let i = points; i >= 0; i--) {
    const t = i / points;
    const noise = () => (Math.random() - 0.5) * 2;
    
    let vitals: Vitals;
    
    switch (trend) {
      case 'stable':
        vitals = {
          heartRate: baseVitals.heartRate + noise() * 3,
          systolicBP: baseVitals.systolicBP + noise() * 4,
          diastolicBP: baseVitals.diastolicBP + noise() * 3,
          spO2: Math.min(100, baseVitals.spO2 + noise() * 0.5),
          temperature: baseVitals.temperature + noise() * 0.1,
          lactate: Math.max(0.3, baseVitals.lactate + noise() * 0.1),
          wbc: Math.max(2, baseVitals.wbc + noise() * 0.3),
          timestamp: generateTimestamp(i),
        };
        break;
        
      case 'deteriorating':
        vitals = {
          heartRate: baseVitals.heartRate - 20 * t + noise() * 2 + 20,
          systolicBP: baseVitals.systolicBP + 15 * t + noise() * 3 - 15,
          diastolicBP: baseVitals.diastolicBP + 10 * t + noise() * 2 - 10,
          spO2: Math.min(100, baseVitals.spO2 + 4 * t + noise() * 0.3 - 4),
          temperature: baseVitals.temperature - 0.8 * t + noise() * 0.1 + 0.8,
          lactate: Math.max(0.3, baseVitals.lactate - 1.5 * t + noise() * 0.1 + 1.5),
          wbc: Math.max(2, baseVitals.wbc - 3 * t + noise() * 0.2 + 3),
          timestamp: generateTimestamp(i),
        };
        break;
        
      case 'improving':
        vitals = {
          heartRate: baseVitals.heartRate + 15 * t + noise() * 2 - 15,
          systolicBP: baseVitals.systolicBP - 10 * t + noise() * 3 + 10,
          diastolicBP: baseVitals.diastolicBP - 8 * t + noise() * 2 + 8,
          spO2: Math.min(100, baseVitals.spO2 - 3 * t + noise() * 0.3 + 3),
          temperature: baseVitals.temperature + 0.5 * t + noise() * 0.1 - 0.5,
          lactate: Math.max(0.3, baseVitals.lactate + 0.8 * t + noise() * 0.1 - 0.8),
          wbc: Math.max(2, baseVitals.wbc + 2 * t + noise() * 0.2 - 2),
          timestamp: generateTimestamp(i),
        };
        break;
        
      case 'critical':
        vitals = {
          heartRate: baseVitals.heartRate - 30 * t + noise() * 3 + 30,
          systolicBP: baseVitals.systolicBP + 25 * t + noise() * 3 - 25,
          diastolicBP: baseVitals.diastolicBP + 15 * t + noise() * 2 - 15,
          spO2: Math.min(100, baseVitals.spO2 + 8 * t + noise() * 0.5 - 8),
          temperature: baseVitals.temperature - 1.2 * t + noise() * 0.1 + 1.2,
          lactate: Math.max(0.3, baseVitals.lactate - 2.5 * t + noise() * 0.2 + 2.5),
          wbc: Math.max(2, baseVitals.wbc - 5 * t + noise() * 0.3 + 5),
          timestamp: generateTimestamp(i),
        };
        break;
    }
    
    // Round values
    vitals.heartRate = Math.round(vitals.heartRate);
    vitals.systolicBP = Math.round(vitals.systolicBP);
    vitals.diastolicBP = Math.round(vitals.diastolicBP);
    vitals.spO2 = Math.round(vitals.spO2 * 10) / 10;
    vitals.temperature = Math.round(vitals.temperature * 10) / 10;
    vitals.lactate = Math.round(vitals.lactate * 10) / 10;
    vitals.wbc = Math.round(vitals.wbc * 10) / 10;
    
    history.push(vitals);
  }
  
  return history;
}

function buildPatient(
  id: string, bed: string, age: number, sex: 'M' | 'F',
  diagnosis: string, baseVitals: Vitals, trend: 'stable' | 'deteriorating' | 'improving' | 'critical'
): Patient {
  const vitalHistory = generateVitalHistory(baseVitals, trend);
  const currentVitals = vitalHistory[vitalHistory.length - 1];
  const result = calculateRiskScore(currentVitals, vitalHistory);
  
  const riskHistory: RiskSnapshot[] = vitalHistory.map((v, i) => {
    const histSlice = vitalHistory.slice(0, i + 1);
    const r = calculateRiskScore(v, histSlice);
    return { score: r.score, level: r.level, timestamp: v.timestamp };
  });
  
  const trendDurations: Record<string, string> = {
    stable: '—',
    deteriorating: `${Math.floor(Math.random() * 4 + 2)}h ${Math.floor(Math.random() * 50 + 10)}m`,
    improving: `${Math.floor(Math.random() * 3 + 1)}h ${Math.floor(Math.random() * 50 + 10)}m`,
    critical: `${Math.floor(Math.random() * 6 + 3)}h ${Math.floor(Math.random() * 50 + 10)}m`,
  };
  
  let riskTrendDir: 'rising' | 'falling' | 'stable' = 'stable';
  if (trend === 'deteriorating' || trend === 'critical') riskTrendDir = 'rising';
  if (trend === 'improving') riskTrendDir = 'falling';
  
  return {
    id,
    bed,
    age,
    sex,
    admissionDate: generateTimestamp(Math.floor(Math.random() * 72 + 24)),
    diagnosis,
    currentVitals,
    vitalHistory,
    riskScore: result.score,
    riskLevel: result.level,
    riskTrend: riskTrendDir,
    riskHistory,
    contributors: result.contributors,
    trendDuration: trendDurations[trend],
    trendExplanation: result.explanation,
    alertState: result.level === 'CRITICAL' ? 'ACTIVE' : result.level === 'HIGH' ? 'ACTIVE' : null,
    lastUpdated: currentVitals.timestamp,
  };
}

// ============================================================
// 12 SIMULATED PATIENTS
// ============================================================

export function generatePatients(): Patient[] {
  return [
    // CRITICAL patients
    buildPatient('P-001', 'B05', 68, 'M', 'Post-surgical pneumonia',
      { heartRate: 118, systolicBP: 88, diastolicBP: 52, spO2: 89, temperature: 39.2, lactate: 4.1, wbc: 18.5, timestamp: '' },
      'critical'
    ),
    buildPatient('P-002', 'B11', 74, 'F', 'Urinary tract infection with bacteremia',
      { heartRate: 112, systolicBP: 92, diastolicBP: 58, spO2: 91, temperature: 38.9, lactate: 3.4, wbc: 16.2, timestamp: '' },
      'critical'
    ),
    
    // HIGH risk patients
    buildPatient('P-003', 'B03', 55, 'M', 'Abdominal surgery — Day 2',
      { heartRate: 105, systolicBP: 98, diastolicBP: 62, spO2: 93, temperature: 38.4, lactate: 2.8, wbc: 14.1, timestamp: '' },
      'deteriorating'
    ),
    buildPatient('P-004', 'B07', 62, 'F', 'Community-acquired pneumonia',
      { heartRate: 102, systolicBP: 100, diastolicBP: 65, spO2: 92, temperature: 38.6, lactate: 2.5, wbc: 13.8, timestamp: '' },
      'deteriorating'
    ),
    buildPatient('P-005', 'B09', 48, 'M', 'Pancreatitis',
      { heartRate: 98, systolicBP: 105, diastolicBP: 68, spO2: 94, temperature: 38.2, lactate: 2.3, wbc: 12.5, timestamp: '' },
      'deteriorating'
    ),
    
    // MODERATE risk patients
    buildPatient('P-006', 'B02', 71, 'F', 'Hip replacement recovery',
      { heartRate: 88, systolicBP: 115, diastolicBP: 72, spO2: 95, temperature: 37.8, lactate: 1.8, wbc: 10.2, timestamp: '' },
      'stable'
    ),
    buildPatient('P-007', 'B04', 44, 'M', 'Motorcycle accident — polytrauma',
      { heartRate: 92, systolicBP: 110, diastolicBP: 70, spO2: 96, temperature: 37.5, lactate: 1.6, wbc: 9.8, timestamp: '' },
      'stable'
    ),
    buildPatient('P-008', 'B08', 58, 'F', 'Diabetic ketoacidosis — recovering',
      { heartRate: 85, systolicBP: 120, diastolicBP: 75, spO2: 96, temperature: 37.3, lactate: 1.5, wbc: 8.9, timestamp: '' },
      'improving'
    ),
    
    // LOW risk patients
    buildPatient('P-009', 'B01', 35, 'M', 'Appendectomy — Day 3',
      { heartRate: 72, systolicBP: 125, diastolicBP: 80, spO2: 98, temperature: 36.8, lactate: 0.9, wbc: 7.2, timestamp: '' },
      'stable'
    ),
    buildPatient('P-010', 'B06', 29, 'F', 'Observation — chest pain evaluation',
      { heartRate: 68, systolicBP: 118, diastolicBP: 76, spO2: 99, temperature: 36.6, lactate: 0.7, wbc: 6.5, timestamp: '' },
      'stable'
    ),
    buildPatient('P-011', 'B10', 82, 'M', 'Elective knee replacement — Day 4',
      { heartRate: 76, systolicBP: 130, diastolicBP: 78, spO2: 97, temperature: 36.9, lactate: 1.0, wbc: 7.8, timestamp: '' },
      'stable'
    ),
    buildPatient('P-012', 'B12', 41, 'F', 'Laparoscopic cholecystectomy — Day 1',
      { heartRate: 70, systolicBP: 122, diastolicBP: 78, spO2: 98, temperature: 36.7, lactate: 0.8, wbc: 6.8, timestamp: '' },
      'stable'
    ),
  ];
}

// ============================================================
// GENERATE ALERTS
// ============================================================

export function generateAlerts(patients: Patient[]): Alert[] {
  const alerts: Alert[] = [];
  
  patients.forEach(patient => {
    if (patient.riskLevel === 'CRITICAL') {
      alerts.push({
        id: `ALR-${patient.id}-001`,
        patientId: patient.id,
        bed: patient.bed,
        severity: 'CRITICAL',
        riskScore: patient.riskScore,
        timestamp: generateTimestamp(0.5),
        trigger: 'Rapid deterioration trend detected — multiple parameters trending adversely',
        contributors: patient.contributors.slice(0, 4),
        status: 'ACTIVE',
      });
    }
    
    if (patient.riskLevel === 'HIGH') {
      alerts.push({
        id: `ALR-${patient.id}-001`,
        patientId: patient.id,
        bed: patient.bed,
        severity: 'HIGH',
        riskScore: patient.riskScore,
        timestamp: generateTimestamp(1),
        trigger: 'Sustained elevated risk — deterioration pattern emerging',
        contributors: patient.contributors.slice(0, 3),
        status: 'ACTIVE',
      });
    }
    
    if (patient.riskLevel === 'MODERATE' && patient.riskTrend === 'rising') {
      alerts.push({
        id: `ALR-${patient.id}-001`,
        patientId: patient.id,
        bed: patient.bed,
        severity: 'WATCH',
        riskScore: patient.riskScore,
        timestamp: generateTimestamp(2),
        trigger: 'Risk trajectory trending upward — monitoring recommended',
        contributors: patient.contributors.slice(0, 2),
        status: 'ACTIVE',
      });
    }
  });
  
  return alerts.sort((a, b) => {
    const severityOrder: Record<AlertSeverity, number> = { CRITICAL: 0, HIGH: 1, WATCH: 2 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });
}

// ============================================================
// GENERATE AUDIT LOG
// ============================================================

export function generateAuditLog(patients: Patient[], alerts: Alert[]): AuditEvent[] {
  const events: AuditEvent[] = [];
  let eventId = 1;
  
  // System startup
  events.push({
    id: `EVT-${String(eventId++).padStart(3, '0')}`,
    timestamp: generateTimestamp(8),
    patientId: 'SYSTEM',
    event: 'Sepsisense AI Risk Engine initialized',
    status: 'COMPLETED',
  });
  
  events.push({
    id: `EVT-${String(eventId++).padStart(3, '0')}`,
    timestamp: generateTimestamp(7.5),
    patientId: 'SYSTEM',
    event: 'Connected to ICU-A data feed (simulated)',
    status: 'COMPLETED',
  });
  
  // Patient admissions
  patients.forEach(p => {
    events.push({
      id: `EVT-${String(eventId++).padStart(3, '0')}`,
      timestamp: p.admissionDate,
      patientId: p.id,
      event: `Patient admitted — ${p.diagnosis}`,
      status: 'COMPLETED',
    });
  });
  
  // Risk escalations
  patients.filter(p => p.riskLevel === 'HIGH' || p.riskLevel === 'CRITICAL').forEach(p => {
    events.push({
      id: `EVT-${String(eventId++).padStart(3, '0')}`,
      timestamp: generateTimestamp(3),
      patientId: p.id,
      event: `Risk increased to ${p.riskScore}`,
      riskScore: p.riskScore,
      alertSeverity: p.riskLevel === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
      status: 'COMPLETED',
    });
  });
  
  // Alert events
  alerts.forEach(alert => {
    events.push({
      id: `EVT-${String(eventId++).padStart(3, '0')}`,
      timestamp: alert.timestamp,
      patientId: alert.patientId,
      event: `${alert.severity} ALERT generated — ${alert.trigger}`,
      riskScore: alert.riskScore,
      alertSeverity: alert.severity,
      status: 'ACTIVE',
    });
  });
  
  // Some acknowledged alerts
  const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL');
  if (criticalAlerts.length > 0) {
    events.push({
      id: `EVT-${String(eventId++).padStart(3, '0')}`,
      timestamp: generateTimestamp(0.3),
      patientId: criticalAlerts[0].patientId,
      event: 'Alert acknowledged by nurse',
      action: 'ACKNOWLEDGED',
      user: 'Nurse R. Sharma',
      status: 'COMPLETED',
    });
    
    events.push({
      id: `EVT-${String(eventId++).padStart(3, '0')}`,
      timestamp: generateTimestamp(0.2),
      patientId: criticalAlerts[0].patientId,
      event: 'Escalated for clinician review',
      action: 'ESCALATED',
      user: 'Nurse R. Sharma',
      status: 'PENDING',
    });
  }
  
  return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}
