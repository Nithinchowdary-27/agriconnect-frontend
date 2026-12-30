import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  ShieldCheck,
  Tractor,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

function getRoleHomePath(role) {
  if (role === 'machine_owner') return '/machine-owner/dashboard';
  if (role === 'store_owner') return '/owner-dashboard';
  if (role === 'admin') return '/admin';
  return '/home';
}

export default function MachineOwnerPortal() {
  const { user, isAuthenticated, loading, login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (loading) {
    return <Loader fullScreen text="Loading Machine Owner Portal..." />;
  }

  if (isAuthenticated && user?.role === 'machine_owner') {
    return <Navigate to="/machine-owner/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setSubmitting(true);
      const loggedInUser = await login({ email, password });

      if (loggedInUser.role === 'machine_owner') {
        showToast(`Welcome back, ${loggedInUser.name}!`, 'success');
        navigate('/machine-owner/dashboard', { replace: true });
      } else {
        showToast(
          `Signed in as ${loggedInUser.role.replace('_', ' ')}. Redirecting to your portal.`,
          'info'
        );
        navigate(getRoleHomePath(loggedInUser.role), { replace: true });
      }
    } catch (err) {
      const msg = err?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSwitchAccount = () => {
    logout();
    showToast('Signed out. Sign in with your Machine Owner account.', 'info');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Branded Machine Owner / CHC Portal Overview */}
        <div className="lg:col-span-7 bg-gradient-to-br from-[#1B3A2D] via-[#1F6F43] to-[#14532D] rounded-3xl p-7 sm:p-10 text-white shadow-xl flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 border border-white/20 text-xs font-bold uppercase tracking-wider text-emerald-100">
              <Tractor className="w-4 h-4 text-amber-300" />
              <span>Machine Owner & CHC Portal</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                Manage Your Harvesters, Tractors & Farm Bookings
              </h1>
              <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed max-w-xl">
                A dedicated portal for paddy harvester, combine harvester, tractor, rotavator, and drone operators across Telangana. Receive direct bookings with field GPS pins and transparent pricing.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 flex items-start gap-3">
                <BadgeCheck className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold">Verified Operator Badge</div>
                  <div className="text-xs text-emerald-100/80 mt-0.5">
                    Admin ID/RC verification builds trust with local farmers.
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 flex items-start gap-3">
                <CalendarCheck className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold">Double-Booking Protection</div>
                  <div className="text-xs text-emerald-100/80 mt-0.5">
                    Block busy or maintenance dates and avoid overlapping slots.
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-sky-200 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold">Exact Field GPS Pins</div>
                  <div className="text-xs text-emerald-100/80 mt-0.5">
                    Every booking includes farmland location, crop type & acres.
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-200 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold">Full Rate Control</div>
                  <div className="text-xs text-emerald-100/80 mt-0.5">
                    Set per-acre, per-hour, or per-day rates plus shifting charges.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/register?role=machine_owner"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[#1B3A2D] hover:bg-emerald-50 font-extrabold text-sm shadow-lg transition-all"
            >
              <UserPlus className="w-4 h-4 text-[#1F6F43]" />
              <span>Register My Machines</span>
            </Link>
            <Link
              to="/machinery"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/30 font-bold text-sm transition-all"
            >
              <span>Browse Live Listings</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right: Dedicated Sign In or Role Switch Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 shadow-xl p-7 sm:p-8 flex flex-col justify-center">
          {isAuthenticated && user ? (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
                <Tractor className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-black text-[#1B3A2D]">
                  Signed in as {user.name}
                </h2>
                <p className="text-sm text-slate-600">
                  Your current account role is{' '}
                  <strong className="capitalize text-slate-800">
                    {user.role.replace('_', ' ')}
                  </strong>
                  . This portal is for Machine Owner accounts.
                </p>
              </div>
              <div className="space-y-2.5 pt-2">
                <Link
                  to={getRoleHomePath(user.role)}
                  className="w-full py-3 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Go to My Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="w-full py-3 rounded-xl border border-slate-200 hover:bg-red-50 hover:border-red-200 text-slate-700 hover:text-red-700 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out & Switch Account</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-14 h-14 bg-gradient-to-tr from-[#1B3A2D] to-[#1F6F43] rounded-2xl flex items-center justify-center text-white mx-auto shadow-md mb-3">
                  <Tractor className="w-8 h-8 text-amber-300" />
                </div>
                <h2 className="text-2xl font-black text-[#1B3A2D] tracking-tight">
                  Machine Owner Sign In
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Open your harvester & tractor management dashboard
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@example.com"
                      className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm text-slate-800 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm text-slate-800 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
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
                  <span>{submitting ? 'Signing In...' : 'Open Machine Dashboard'}</span>
                </button>
              </form>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-center text-xs text-slate-600">
                <div>
                  New machine operator?{' '}
                  <Link
                    to="/register?role=machine_owner"
                    className="font-bold text-[#1F6F43] hover:underline"
                  >
                    Create Machine Owner Account
                  </Link>
                </div>
                <div>
                  Farmer, Store Owner, or Admin?{' '}
                  <Link to="/login" className="font-semibold text-slate-800 hover:underline">
                    Standard Login
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
