'use client';
// ============================================================
// SEPSISENSE AI — Application Shell
// Master layout: sidebar, header, bottom nav, page routing
// ============================================================

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import {
  IconDashboard, IconPatients, IconAlerts, IconAnalytics,
  IconSimulation, IconAuditLog, IconSettings, IconArchitecture,
  IconSecurity, IconBell, IconUser, IconMore, IconActivity, IconMenu, IconX,
} from './Icons';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/PatientsPage';
import PatientDetailPage from './pages/PatientDetailPage';
import AlertsPage from './pages/AlertsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SimulationPage from './pages/SimulationPage';
import AuditLogPage from './pages/AuditLogPage';
import SettingsPage from './pages/SettingsPage';
import ArchitecturePage from './pages/ArchitecturePage';
import SecurityPage from './pages/SecurityPage';
import DemoOverlay from './DemoOverlay';
import ToastContainer from './ToastContainer';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: IconDashboard },
  { id: 'patients', label: 'Patients', icon: IconPatients },
  { id: 'alerts', label: 'Alerts', icon: IconAlerts },
  { id: 'analytics', label: 'Analytics', icon: IconAnalytics },
  { id: 'simulation', label: 'Simulation', icon: IconSimulation },
  { id: 'audit', label: 'Audit Log', icon: IconAuditLog },
  { id: 'architecture', label: 'Architecture', icon: IconArchitecture },
  { id: 'security', label: 'Security', icon: IconSecurity },
  { id: 'settings', label: 'Settings', icon: IconSettings },
];

const MOBILE_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: IconDashboard },
  { id: 'patients', label: 'Patients', icon: IconPatients },
  { id: 'alerts', label: 'Alerts', icon: IconAlerts },
  { id: 'more', label: 'More', icon: IconMore },
];

export default function AppShell() {
  const { state, dispatch } = useApp();
  const [showMore, setShowMore] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const activeAlerts = state.alerts.filter(a => a.status === 'ACTIVE').length;

  // Landing page
  if (state.currentPage === 'landing') {
    return (
      <>
        <LandingPage />
        <ToastContainer />
      </>
    );
  }

  const navigate = (page: string) => {
    if (page === 'more') {
      setShowMore(!showMore);
      return;
    }
    setShowMore(false);
    dispatch({ type: 'SET_PAGE', page });
    dispatch({ type: 'SELECT_PATIENT', id: null });
  };

  const renderPage = () => {
    if (state.selectedPatientId) {
      return <PatientDetailPage />;
    }

    switch (state.currentPage) {
      case 'dashboard': return <DashboardPage />;
      case 'patients': return <PatientsPage />;
      case 'alerts': return <AlertsPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'simulation': return <SimulationPage />;
      case 'audit': return <AuditLogPage />;
      case 'settings': return <SettingsPage />;
      case 'architecture': return <ArchitecturePage />;
      case 'security': return <SecurityPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* ========== DESKTOP SIDEBAR ========== */}
      <nav className="nav-sidebar">
        {/* Logo */}
        <div style={{ padding: '8px 20px 24px', borderBottom: '1px solid var(--border-subtle)', marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 12px rgba(6,182,212,0.3)',
            }}>
              <IconActivity size={18} color="white" />
            </div>
            <div>
              <div className="nav-label" style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
                SepsiSense
              </div>
              <div className="nav-label" style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Clinical Intelligence
              </div>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <div style={{ flex: 1, padding: '4px 0', overflowY: 'auto' }}>
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${state.currentPage === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={18} />
              <span className="nav-label">{item.label}</span>
              {item.id === 'alerts' && activeAlerts > 0 && (
                <span style={{
                  marginLeft: 'auto',
                  background: 'var(--risk-critical)',
                  color: 'white',
                  fontSize: '0.6rem',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: 10,
                  minWidth: 18,
                  textAlign: 'center',
                }}>
                  {activeAlerts}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Simulation Badge */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-subtle)' }}>
          <div className="sim-badge" style={{ width: '100%', justifyContent: 'center' }}>
            <span className="sim-badge-dot" />
            <span className="nav-label">Simulated Data</span>
          </div>
        </div>
      </nav>

      {/* ========== HEADER ========== */}
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Mobile logo */}
          <div className="hide-desktop" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 7,
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <IconActivity size={15} color="white" />
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              SepsiSense AI
            </span>
          </div>

          <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {state.currentPage === 'dashboard' ? 'ICU Dashboard' :
               state.currentPage === 'patients' ? 'Patient Monitor' :
               state.currentPage === 'alerts' ? 'Alert Center' :
               state.currentPage === 'analytics' ? 'Analytics' :
               state.currentPage === 'simulation' ? 'Live Simulation' :
               state.currentPage === 'audit' ? 'Audit Log' :
               state.currentPage === 'architecture' ? 'System Architecture' :
               state.currentPage === 'security' ? 'Security & Privacy' :
               state.currentPage === 'settings' ? 'Settings' :
               state.selectedPatientId ? 'Patient Detail' : 'Dashboard'}
            </span>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>•</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{state.icuName}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Simulation indicator */}
          <div className="sim-badge hide-mobile">
            <span className="sim-badge-dot" />
            Simulation Mode
          </div>

          {state.simulation.isRunning && (
            <div className="live-indicator">
              <span className="live-dot" />
              LIVE
            </div>
          )}

          {/* Round Mode Toggle */}
          <button
            className="btn-secondary btn-sm hide-mobile"
            onClick={() => dispatch({ type: 'TOGGLE_ROUND_MODE' })}
            style={{ fontSize: '0.65rem' }}
          >
            {state.isRoundMode ? '✕ Exit Rounds' : '📋 Round Mode'}
          </button>

          {/* Notifications */}
          <button
            className="btn-ghost"
            onClick={() => setShowNotifications(!showNotifications)}
            style={{ position: 'relative', padding: 8 }}
          >
            <IconBell size={18} />
            {activeAlerts > 0 && (
              <span style={{
                position: 'absolute', top: 4, right: 4,
                width: 8, height: 8, borderRadius: '50%',
                background: 'var(--risk-critical)',
                border: '2px solid var(--bg-primary)',
              }} />
            )}
          </button>

          {/* Profile */}
          <button className="btn-ghost hide-mobile" style={{ padding: 8 }}>
            <IconUser size={18} />
          </button>
        </div>
      </header>

      {/* ========== NOTIFICATION DROPDOWN ========== */}
      {showNotifications && (
        <div style={{
          position: 'fixed', top: 60, right: 16, width: 320, maxHeight: 400,
          background: 'var(--bg-card)', border: '1px solid var(--border-normal)',
          borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)',
          zIndex: 200, overflowY: 'auto', padding: 16,
        }} className="animate-slide-down">
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>
            Notifications
          </div>
          {activeAlerts === 0 ? (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '20px 0', textAlign: 'center' }}>
              No active critical alerts<br />
              <span style={{ fontSize: '0.65rem' }}>ICU is currently stable</span>
            </div>
          ) : (
            state.alerts.filter(a => a.status === 'ACTIVE').slice(0, 5).map(alert => (
              <div key={alert.id} style={{
                padding: '10px 12px', borderRadius: 'var(--radius-sm)',
                background: alert.severity === 'CRITICAL' ? 'var(--risk-critical-bg)' : 'var(--risk-high-bg)',
                marginBottom: 6, cursor: 'pointer',
              }} onClick={() => {
                dispatch({ type: 'SELECT_PATIENT', id: alert.patientId });
                setShowNotifications(false);
              }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: alert.severity === 'CRITICAL' ? 'var(--risk-critical)' : 'var(--risk-high)' }}>
                  {alert.severity} — {alert.patientId}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  {alert.trigger.slice(0, 60)}...
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ========== MAIN CONTENT ========== */}
      <main className="main-content">
        <div className="page-enter" key={state.selectedPatientId || state.currentPage}>
          {renderPage()}
        </div>
      </main>

      {/* ========== MOBILE BOTTOM NAV ========== */}
      <nav className="bottom-nav">
        {MOBILE_NAV.map(item => (
          <button
            key={item.id}
            className={`bottom-nav-item ${state.currentPage === item.id ? 'active' : ''}`}
            onClick={() => navigate(item.id)}
          >
            <item.icon size={22} />
            <span>{item.label}</span>
            {item.id === 'alerts' && activeAlerts > 0 && (
              <span style={{
                position: 'absolute', top: 6, right: 'calc(50% - 16px)',
                width: 7, height: 7, borderRadius: '50%',
                background: 'var(--risk-critical)',
              }} />
            )}
          </button>
        ))}
      </nav>

      {/* ========== MORE MENU (MOBILE) ========== */}
      {showMore && (
        <div style={{
          position: 'fixed', bottom: 64, left: 0, right: 0,
          background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-subtle)',
          zIndex: 101, padding: '12px 16px',
        }} className="animate-slide-up">
          {NAV_ITEMS.filter(i => !['dashboard', 'patients', 'alerts'].includes(i.id)).map(item => (
            <button
              key={item.id}
              className={`nav-item ${state.currentPage === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
          <div style={{ padding: '8px 0' }}>
            <button
              className="btn-secondary btn-sm"
              onClick={() => { dispatch({ type: 'TOGGLE_ROUND_MODE' }); setShowMore(false); }}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {state.isRoundMode ? '✕ Exit Round Mode' : '📋 Enter Round Mode'}
            </button>
          </div>
        </div>
      )}

      {/* ========== OVERLAYS ========== */}
      {showNotifications && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 150 }}
          onClick={() => setShowNotifications(false)}
        />
      )}
      {showMore && (
        <div
          style={{ position: 'fixed', inset: 0, bottom: 64, zIndex: 100 }}
          onClick={() => setShowMore(false)}
        />
      )}

      {/* Demo Mode Overlay */}
      {state.isDemoMode && <DemoOverlay />}

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Global Disclaimer */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
        background: 'rgba(249,115,22,0.06)', borderTop: '1px solid rgba(249,115,22,0.15)',
        padding: '4px 16px', textAlign: 'center',
        fontSize: '0.55rem', color: 'rgba(249,115,22,0.7)', fontWeight: 500,
        letterSpacing: '0.03em',
      }} className="hide-mobile">
        SEPSISENSE AI IS A HACKATHON MVP USING SIMULATED DATA • Not for clinical diagnosis or treatment • Risk scores are advisory only • Final decisions remain with qualified clinicians
      </div>
    </div>
  );
}
