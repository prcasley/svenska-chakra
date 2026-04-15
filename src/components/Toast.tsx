import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { ToastMessage } from '../types';
import './Toast.css';

interface ToastContextValue {
  showToast: (message: Omit<ToastMessage, 'id'>) => void;
  showXP: (amount: number) => void;
  showSuccess: (text: string) => void;
  showError: (text: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const counterRef = useRef(0);

  const showToast = useCallback((message: Omit<ToastMessage, 'id'>) => {
    const id = `toast_${++counterRef.current}`;
    const duration = message.duration ?? 3000;
    const toast: ToastMessage = { ...message, id };

    setToasts(prev => [...prev, toast]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const showXP = useCallback((amount: number) => {
    showToast({ text: `+${amount} XP`, type: 'xp', duration: 2000 });
  }, [showToast]);

  const showSuccess = useCallback((text: string) => {
    showToast({ text, type: 'success' });
  }, [showToast]);

  const showError = useCallback((text: string) => {
    showToast({ text, type: 'error' });
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, showXP, showSuccess, showError }}>
      {children}
      <div className="toast-container" aria-live="polite" aria-atomic="false">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast toast--${toast.type}`} role="alert">
            {toast.type === 'xp' && <span className="toast-xp-icon">⚡</span>}
            {toast.type === 'success' && <span>✓ </span>}
            {toast.type === 'error' && <span>✗ </span>}
            {toast.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
