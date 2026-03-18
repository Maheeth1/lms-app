// src/components/ui/index.tsx
import React, { useState } from 'react';
import Icon from './Icon';

// ── SPINNER ────────────────────────────────────────────────────────────────
export const Spinner: React.FC = () => (
  <div className="loader"><div className="spinner" /></div>
);

// ── AVATAR ─────────────────────────────────────────────────────────────────
interface AvatarProps { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; }
export const Avatar: React.FC<AvatarProps> = ({ name, size = 'md' }) => (
  <div className={`avatar avatar-${size}`}>
    {name.slice(0, 2).toUpperCase()}
  </div>
);

// ── BADGE ──────────────────────────────────────────────────────────────────
interface BadgeProps { label: string; variant?: string; }
export const Badge: React.FC<BadgeProps> = ({ label, variant }) => {
  const v = variant || label.toLowerCase().replace(/\s+/g, '-');
  return <span className={`badge badge-${v}`}>{label}</span>;
};

// ── PROGRESS BAR ───────────────────────────────────────────────────────────
interface ProgressProps { value: number; variant?: 'default' | 'success' | 'warning'; }
export const ProgressBar: React.FC<ProgressProps> = ({ value, variant = 'default' }) => (
  <div className="progress-bar">
    <div
      className={`progress-fill${variant !== 'default' ? ` ${variant}` : ''}`}
      style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
    />
  </div>
);

// ── MODAL ──────────────────────────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}
export const Modal: React.FC<ModalProps> = ({ open, title, onClose, children, footer, width }) => {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={width ? { width } : undefined}>
        <div className="flex items-center justify-between mb-20">
          <h2 className="modal-title" style={{ marginBottom: 0 }}>{title}</h2>
          <button className="icon-btn" onClick={onClose}><Icon name="x" size={18} /></button>
        </div>
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

// ── CONFIRM DIALOG ─────────────────────────────────────────────────────────
interface ConfirmProps {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  variant?: 'danger' | 'primary';
}
export const ConfirmDialog: React.FC<ConfirmProps> = ({ open, title, message, onConfirm, onCancel, confirmLabel = 'Confirm', variant = 'danger' }) => (
  <Modal open={open} title={title} onClose={onCancel}
    footer={
      <>
        <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button className={`btn btn-${variant}`} onClick={onConfirm}>{confirmLabel}</button>
      </>
    }
  >
    <p style={{ color: 'var(--text-2)', fontSize: 14, lineHeight: 1.6 }}>{message}</p>
  </Modal>
);

// ── TABS ───────────────────────────────────────────────────────────────────
interface TabsProps {
  tabs: { key: string; label: string }[];
  active: string;
  onChange: (key: string) => void;
}
export const Tabs: React.FC<TabsProps> = ({ tabs, active, onChange }) => (
  <div className="tabs">
    {tabs.map(t => (
      <button key={t.key} className={`tab ${active === t.key ? 'active' : ''}`} onClick={() => onChange(t.key)}>
        {t.label}
      </button>
    ))}
  </div>
);

// ── FORM FIELD ─────────────────────────────────────────────────────────────
interface FieldProps {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}
export const Field: React.FC<FieldProps> = ({ label, children, required }) => (
  <div className="form-group">
    <label className="form-label">{label}{required && <span style={{ color: 'var(--danger)', marginLeft: 2 }}>*</span>}</label>
    {children}
  </div>
);

// ── EMPTY STATE ────────────────────────────────────────────────────────────
interface EmptyProps { icon?: string; message?: string; }
export const Empty: React.FC<EmptyProps> = ({ icon = '📭', message = 'No data found' }) => (
  <div className="empty-state">
    <div className="empty-state-icon">{icon}</div>
    <div className="empty-state-text">{message}</div>
  </div>
);

// ── TOAST ──────────────────────────────────────────────────────────────────
interface ToastProps { message: string; type?: 'success' | 'error' | 'info'; }
export const Toast: React.FC<ToastProps> = ({ message, type = 'success' }) => {
  const colors = { success: 'var(--success)', error: 'var(--danger)', info: 'var(--accent)' };
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
      background: 'var(--surface)', border: `1px solid ${colors[type]}`,
      borderLeft: `4px solid ${colors[type]}`,
      borderRadius: 'var(--radius)', padding: '12px 18px',
      fontSize: 14, color: 'var(--text)', boxShadow: 'var(--shadow-lg)',
      animation: 'slideUp 0.2s ease',
      display: 'flex', alignItems: 'center', gap: 10,
    }}>
      {type === 'success' && <Icon name="check" size={16} color={colors[type]} />}
      {type === 'error' && <Icon name="alert" size={16} color={colors[type]} />}
      {type === 'info' && <Icon name="info" size={16} color={colors[type]} />}
      {message}
    </div>
  );
};

// ── STAT CARD ──────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeUp?: boolean;
  icon: React.ReactNode;
  color?: string;
}
export const StatCard: React.FC<StatCardProps> = ({ label, value, change, changeUp, icon, color = 'var(--accent)' }) => (
  <div className="stat-card">
    <div className="stat-card-glow" style={{ background: color }} />
    <div className="stat-icon">{icon}</div>
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
    {change && (
      <div className="stat-change" style={{ color: changeUp ? 'var(--success)' : 'var(--warning)' }}>
        <Icon name={changeUp ? 'arrow-up' : 'arrow-down'} size={12} />
        {change}
      </div>
    )}
  </div>
);
