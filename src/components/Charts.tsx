'use client';
// ============================================================
// SEPSISENSE AI — Vital Trend Charts
// Time-series line charts using Recharts
// ============================================================

import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, ReferenceArea, Area, AreaChart,
} from 'recharts';
import { Vitals } from '@/lib/types';
import { NORMAL_RANGES } from '@/lib/risk-engine';
import { formatTime } from '@/lib/utils';

interface VitalChartProps {
  history: Vitals[];
  parameter: keyof Vitals;
  label: string;
  color: string;
  height?: number;
  showNormalRange?: boolean;
}

export default function VitalChart({ history, parameter, label, color, height = 160, showNormalRange = true }: VitalChartProps) {
  const data = history.map((v, i) => ({
    time: formatTime(v.timestamp),
    value: typeof v[parameter] === 'number' ? v[parameter] : 0,
    index: i,
  }));

  const range = NORMAL_RANGES[parameter as keyof typeof NORMAL_RANGES];
  const values = data.map(d => d.value as number);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const padding = (maxVal - minVal) * 0.15 || 5;

  return (
    <div className="chart-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {label}
        </span>
        {range && (
          <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
            Normal: {range.min}–{range.max} {range.unit}
          </span>
        )}
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
          <defs>
            <linearGradient id={`gradient-${parameter}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.2} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
          {showNormalRange && range && (
            <ReferenceArea
              y1={range.min}
              y2={range.max}
              fill="rgba(34,197,94,0.04)"
              stroke="none"
            />
          )}
          <XAxis
            dataKey="time"
            tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickLine={false}
            interval={Math.max(1, Math.floor(data.length / 5))}
          />
          <YAxis
            domain={[Math.floor(minVal - padding), Math.ceil(maxVal + padding)]}
            tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
            width={35}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-normal)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              color: 'var(--text-primary)',
            }}
            labelStyle={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}
          />
          {showNormalRange && range && (
            <>
              <ReferenceLine y={range.min} stroke="rgba(34,197,94,0.2)" strokeDasharray="4 4" />
              <ReferenceLine y={range.max} stroke="rgba(34,197,94,0.2)" strokeDasharray="4 4" />
            </>
          )}
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#gradient-${parameter})`}
            dot={{ r: 2.5, fill: color, strokeWidth: 0 }}
            activeDot={{ r: 4, fill: color, stroke: 'white', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================================
// RISK TIMELINE CHART
// ============================================================

interface RiskTimelineProps {
  riskHistory: { score: number; level: string; timestamp: string }[];
  height?: number;
}

export function RiskTimeline({ riskHistory, height = 180 }: RiskTimelineProps) {
  const data = riskHistory.map((r, i) => ({
    time: formatTime(r.timestamp),
    score: r.score,
    index: i,
  }));

  return (
    <div className="chart-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          Risk Trajectory
        </span>
        <span className="live-indicator">
          <span className="live-dot" />
          AI Analysis
        </span>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
          <defs>
            <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
              <stop offset="50%" stopColor="#f97316" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#22c55e" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
          {/* Risk band backgrounds */}
          <ReferenceArea y1={0} y2={29} fill="rgba(34,197,94,0.04)" />
          <ReferenceArea y1={30} y2={59} fill="rgba(234,179,8,0.04)" />
          <ReferenceArea y1={60} y2={79} fill="rgba(249,115,22,0.04)" />
          <ReferenceArea y1={80} y2={100} fill="rgba(239,68,68,0.04)" />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
            axisLine={{ stroke: 'var(--border-subtle)' }}
            tickLine={false}
            interval={Math.max(1, Math.floor(data.length / 5))}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 30, 60, 80, 100]}
            tick={{ fontSize: 9, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
            width={30}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-normal)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              color: 'var(--text-primary)',
            }}
            formatter={(value: any) => [`${value}`, 'Risk Score']}
          />
          <ReferenceLine y={30} stroke="rgba(234,179,8,0.3)" strokeDasharray="4 4" />
          <ReferenceLine y={60} stroke="rgba(249,115,22,0.3)" strokeDasharray="4 4" />
          <ReferenceLine y={80} stroke="rgba(239,68,68,0.3)" strokeDasharray="4 4" />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#f97316"
            strokeWidth={2.5}
            fill="url(#riskGradient)"
            dot={{ r: 3, fill: '#f97316', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: '#ef4444', stroke: 'white', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
      {/* Risk band labels */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 8, flexWrap: 'wrap' }}>
        {[
          { label: 'LOW', color: 'var(--risk-low)' },
          { label: 'MODERATE', color: 'var(--risk-moderate)' },
          { label: 'HIGH', color: 'var(--risk-high)' },
          { label: 'CRITICAL', color: 'var(--risk-critical)' },
        ].map(b => (
          <span key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.6rem', color: b.color, fontWeight: 600 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: b.color, opacity: 0.5 }} />
            {b.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// ANALYTICS CHARTS
// ============================================================

interface BarData {
  name: string;
  value: number;
  color: string;
}

export function SimpleBarChart({ data, height = 200 }: { data: BarData[], height?: number }) {
  const max = Math.max(...data.map(d => d.value));
  
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height, padding: '0 8px' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: d.color, fontFamily: 'var(--font-mono)' }}>
            {d.value}
          </span>
          <div style={{
            width: '100%',
            maxWidth: 40,
            height: `${(d.value / max) * 70}%`,
            background: `linear-gradient(180deg, ${d.color}, ${d.color}33)`,
            borderRadius: '4px 4px 0 0',
            minHeight: 4,
            transition: 'height 0.5s ease',
          }} />
          <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textAlign: 'center', fontWeight: 500 }}>
            {d.name}
          </span>
        </div>
      ))}
    </div>
  );
}
