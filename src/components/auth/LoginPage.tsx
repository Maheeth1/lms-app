// src/components/auth/LoginPage.tsx
'use client';
import React, { useState } from 'react';
import type { User } from '@/types';
import { authApi } from '@/lib/api/client';
import Icon from '@/components/ui/Icon';

interface LoginPageProps {
  onLogin: (user: User, token: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [step, setStep] = useState<'login' | 'forgot' | 'otp'>('login');
  const [email, setEmail] = useState('arjun@techcorp.in');
  const [password, setPassword] = useState('password123');
  const [fpEmail, setFpEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPw, setNewPw] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await authApi.login(email, password);
      if (res.success) {
        localStorage.setItem('lms_token', res.data.token);
        onLogin(res.data.user, res.data.token);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    }
    setLoading(false);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await authApi.forgotPassword(fpEmail);
    setSuccess(`OTP sent to ${fpEmail}`);
    setStep('otp');
    setLoading(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await authApi.resetPassword(otp, newPw);
    setSuccess('Password reset! Please login.');
    setStep('login');
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-bg-glow" />

      <div className="login-card">
        {/* Logo */}
        <div className="login-logo-wrap">
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px',
            boxShadow: '0 8px 24px rgba(61,142,248,0.3)',
          }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 22, color: '#fff' }}>L</span>
          </div>
          <div className="login-title">LearnOS</div>
          <div className="login-sub">
            {step === 'login' ? 'Sign in to your account' :
             step === 'forgot' ? 'Reset your password' :
             'Enter OTP & new password'}
          </div>
        </div>

        {/* Success banner */}
        {success && (
          <div style={{
            background: 'var(--success-dim)', border: '1px solid rgba(34,211,160,0.25)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            fontSize: 13, color: 'var(--success)', marginBottom: 16,
            display: 'flex', gap: 8, alignItems: 'center',
          }}>
            <Icon name="check" size={15} /> {success}
          </div>
        )}

        {/* Error banner */}
        {error && (
          <div style={{
            background: 'var(--danger-dim)', border: '1px solid rgba(240,96,96,0.25)',
            borderRadius: 'var(--radius)', padding: '10px 14px',
            fontSize: 13, color: 'var(--danger)', marginBottom: 16,
            display: 'flex', gap: 8, alignItems: 'center',
          }}>
            <Icon name="alert" size={15} /> {error}
          </div>
        )}

        {/* Login Form */}
        {step === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" value={email}
                onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" value={password}
                onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <div className="flex justify-end">
              <button type="button" className="btn btn-ghost btn-sm"
                style={{ padding: 0, fontSize: 12 }} onClick={() => { setStep('forgot'); setError(''); setSuccess(''); }}>
                Forgot password?
              </button>
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={loading}
              style={{ padding: '11px', fontSize: 15, marginTop: 4 }}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        )}

        {/* Forgot Password Form */}
        {step === 'forgot' && (
          <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Your Email Address</label>
              <input className="form-input" type="email" value={fpEmail}
                onChange={e => setFpEmail(e.target.value)} placeholder="you@company.com" required />
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={loading} style={{ padding: '11px' }}>
              {loading ? 'Sending…' : 'Send OTP'}
            </button>
            <button type="button" className="btn btn-ghost w-full" onClick={() => { setStep('login'); setError(''); setSuccess(''); }}>
              ← Back to login
            </button>
          </form>
        )}

        {/* OTP + Reset Form */}
        {step === 'otp' && (
          <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">OTP Code</label>
              <input className="form-input" value={otp}
                onChange={e => setOtp(e.target.value)} placeholder="6-digit code" required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input className="form-input" type="password" value={newPw}
                onChange={e => setNewPw(e.target.value)} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={loading} style={{ padding: '11px' }}>
              {loading ? 'Resetting…' : 'Reset Password'}
            </button>
            <button type="button" className="btn btn-ghost w-full" onClick={() => { setStep('login'); setSuccess(''); }}>
              ← Back to login
            </button>
          </form>
        )}

        {/* Demo hint */}
        {step === 'login' && (
          <div style={{
            marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)',
            fontSize: 12, color: 'var(--text-3)', textAlign: 'center',
          }}>
            <strong style={{ color: 'var(--text-2)' }}>Demo credentials</strong> — pre-filled above ↑
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
