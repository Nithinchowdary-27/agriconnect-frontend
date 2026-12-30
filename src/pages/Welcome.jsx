import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Camera, LogIn, MapPin, Sprout, TrendingUp, UserPlus,
  Tractor
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Loader from '../components/Loader';

export default function Welcome() {
  const { user, isAuthenticated, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return <Loader fullScreen text={t('welcome.loading')} />;
  }

  if (isAuthenticated && user) {
    if (user.role === 'store_owner') {
      return <Navigate to="/owner-dashboard" replace />;
    }
    if (user.role === 'machine_owner') {
      return <Navigate to="/machine-owner/dashboard" replace />;
    }
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/home" replace />;
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-[#1B3A2D] via-[#1F6F43] to-[#14532D] text-white px-5 py-8">
      <div className="flex items-center justify-center sm:justify-start max-w-5xl w-full mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold uppercase tracking-wider text-emerald-100">
          <Sprout className="w-3.5 h-3.5" />
          <span>{t('welcome.badge')}</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center text-center max-w-md w-full mx-auto py-10 space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-white text-[#1F6F43] shadow-2xl flex items-center justify-center">
          <Sprout className="w-11 h-11" />
        </div>

        <div className="space-y-2.5">
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight">
            AgriConnect
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed">
            {t('welcome.tagline')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-emerald-50">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
            <Camera className="w-3.5 h-3.5 text-amber-300" />
            {t('welcome.featScan')}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
            <MapPin className="w-3.5 h-3.5 text-emerald-200" />
            {t('welcome.featStores')}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
            <TrendingUp className="w-3.5 h-3.5 text-sky-200" />
            {t('welcome.featMandi')}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/15">
            <Tractor className="w-3.5 h-3.5 text-amber-300" />
            Farm Machinery
          </span>
        </div>

        <div className="w-full space-y-3 pt-2">
          <Link
            to="/login"
            className="w-full py-3.5 px-6 rounded-2xl bg-white text-[#1B3A2D] hover:bg-emerald-50 font-extrabold text-sm sm:text-base shadow-xl transition-all flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>{t('welcome.btnLogin')}</span>
          </Link>

          <Link
            to="/register"
            className="w-full py-3.5 px-6 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/30 font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t('welcome.btnRegister')}</span>
          </Link>

          <Link
            to="/register?role=machine_owner"
            className="w-full py-3 px-6 rounded-2xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-100 border border-amber-300/40 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2"
          >
            <Tractor className="w-4 h-4 text-amber-300" />
            <span>Register Harvester / Tractor (యంత్రం యాడ్ చేయండి)</span>
          </Link>
        </div>
      </div>

      <footer className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-emerald-100/75">
        <Link to="/privacy" className="hover:text-white transition-colors">
          Privacy
        </Link>
        <Link to="/terms" className="hover:text-white transition-colors">
          Terms
        </Link>
        <Link to="/contact" className="hover:text-white transition-colors">
          Contact
        </Link>
      </footer>
    </div>
  );
}
