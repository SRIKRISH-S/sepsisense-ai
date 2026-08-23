'use client';
import React from 'react';
import { useApp } from '@/lib/store';

export default function ToastContainer() {
  const { state } = useApp();
  
  if (state.toasts.length === 0) return null;
  
  return (
    <div className="toast-container">
      {state.toasts.map(toast => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}
