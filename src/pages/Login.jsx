import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Sprout, Phone, Lock, Eye, EyeOff, LogIn, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

function isValidIdentifier(raw) {
  const value = raw.trim();
  if (!value) return { ok: false, message: 'Please enter your mobile number (or admin email).' };
  if (value.includes('@')) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ? { ok: true }
      : { ok: false, message: 'Please enter a valid email address.' };
  }
  const digits = value.replace(/\D/g, '');
  const ok =
    digits.length === 10 ||
    (digits.length === 11 && digits.startsWith('0')) ||
    (digits.length === 12 && digits.startsWith('91'));
  return ok
    ? { ok: true }
    : { ok: false, message: 'Please enter a valid 10-digit mobile number.' };
}

export default function Login() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const check = isValidIdentifier(identifier);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    try {
      setSubmitting(true);
      const user = await login({ identifier: identifier.trim(), password });
      showToast(`Welcome back, ${user.name}!`, 'success');

      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'farmer') {
        navigate('/home');
      } else if (user.role === 'store_owner') {
        navigate('/owner-dashboard');
      } else if (user.role === 'machine_owner') {
        navigate('/machine-owner/dashboard');
      } else if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/home');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check credentials.');
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (demoIdentifier, demoPassword) => {
    setIdentifier(demoIdentifier);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/90 shadow-xl p-8 sm:p-10 space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 bg-gradient-to-tr from-[#1B3A2D] to-[#1F6F43] rounded-2xl flex items-center justify-center text-white mx-auto shadow-md mb-3">
            <Sprout className="w-8 h-8 text-emerald-300" />
          </div>
          <h2 className="text-2xl font-black text-[#1B3A2D] tracking-tight">
            Sign In to AgriConnect
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Use your 10-digit mobile number to access your account
          </p>
        </div>

        {/* Demo Credentials Quick Pill Box */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-emerald-900">
            <UserCheck className="w-4 h-4 text-[#1F6F43]" />
            <span>Click to fill Demo Seed Accounts:</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => fillDemoAccount('lakshmi.farmer@agriconnect.com', 'Password@123')}
              className="px-2.5 py-2 rounded-lg bg-white border border-emerald-300 text-[#1F6F43] font-bold text-xs hover:bg-emerald-100 transition-colors shadow-2xs"
            >
              Farmer
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('ramesh.store@agriconnect.com', 'Password@123')}
              className="px-2.5 py-2 rounded-lg bg-white border border-amber-300 text-amber-800 font-bold text-xs hover:bg-amber-100 transition-colors shadow-2xs"
            >
              Store Owner
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('9876543211', 'Password@123')}
              className="px-2.5 py-2 rounded-lg bg-white border border-teal-300 text-teal-800 font-bold text-xs hover:bg-teal-100 transition-colors shadow-2xs"
            >
              Machine Owner
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('admin@agriconnect.com', 'Admin@123')}
              className="px-2.5 py-2 rounded-lg bg-white border border-indigo-300 text-indigo-800 font-bold text-xs hover:bg-indigo-100 transition-colors shadow-2xs"
            >
              Admin
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Mobile Number (or Admin Email)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="identifier"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. 9876543210 or admin@agriconnect.com"
                className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm text-slate-800 font-medium"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Farmers, Store Owners &amp; Machine Owners: enter 10-digit mobile number. Admin: enter email.
            </p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <span className="text-[11px] text-slate-400">Min 8 chars</span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm text-slate-800 font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#1F6F43] hover:bg-[#1B3A2D] text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-bold text-[#1F6F43] hover:underline">
            Register Here
          </Link>
        </div>
      </div>
    </div>
  );
}
