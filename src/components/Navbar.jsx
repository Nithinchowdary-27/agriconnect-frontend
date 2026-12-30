import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  Search, 
  MapPin, 
  TrendingUp, 
  LayoutDashboard, 
  Store, 
  ShieldCheck, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Globe, 
  PhoneCall,
  Tractor,
  CalendarCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import NotificationBell from './machinery/NotificationBell';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully', 'info');
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
      isActive
        ? 'bg-[#1F6F43] text-white'
        : 'text-slate-700 hover:text-[#1F6F43] hover:bg-emerald-50'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `px-4 py-3 rounded-xl text-base font-semibold transition-colors flex items-center gap-3 ${
      isActive
        ? 'bg-[#1F6F43] text-white'
        : 'text-slate-800 hover:bg-emerald-50 hover:text-[#1F6F43]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      {/* Top micro-bar for helpline & rapid language access */}
      <div className="bg-[#1B3A2D] text-emerald-100 px-4 py-1.5 text-xs flex justify-between items-center">
        <div className="flex items-center gap-2">
          <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
          <span>Kisan Helpline: <a href="tel:18001801551" className="font-semibold text-white underline hover:text-amber-300">1800-180-1551</a> (Toll Free)</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-emerald-200">Live Mandi Data: data.gov.in</span>
          <div className="flex items-center gap-1 bg-[#152e24] px-2 py-0.5 rounded text-[11px] font-medium">
            <Globe className="w-3 h-3 text-amber-400" />
            <button 
              onClick={() => setLang('en')} 
              className={`px-1 rounded ${lang === 'en' ? 'text-white font-bold bg-[#1F6F43]' : 'text-emerald-300'}`}
            >
              EN
            </button>
            <span>|</span>
            <button 
              onClick={() => setLang('te')} 
              className={`px-1 rounded ${lang === 'te' ? 'text-white font-bold bg-[#1F6F43]' : 'text-emerald-300'}`}
            >
              తెలుగు
            </button>
            <span>|</span>
            <button 
              onClick={() => setLang('hi')} 
              className={`px-1 rounded ${lang === 'hi' ? 'text-white font-bold bg-[#1F6F43]' : 'text-emerald-300'}`}
            >
              हिंदी
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand Logo */}
          <Link to={isAuthenticated ? '/home' : '/'} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#1B3A2D] to-[#1F6F43] flex items-center justify-center text-white shadow-md shadow-emerald-900/10 group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="font-extrabold text-lg sm:text-xl text-[#1B3A2D] tracking-tight flex items-center gap-1">
                Agri<span className="text-[#1F6F43]">Connect</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-100 text-[#1F6F43]">TS</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium hidden sm:block -mt-0.5">
                {t('nav.tagline')}
              </p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <NavLink to={isAuthenticated ? '/home' : '/'} className={navLinkClass}>
              {t('nav.home')}
            </NavLink>
            <NavLink to="/search" className={navLinkClass}>
              <Search className="w-4 h-4 text-emerald-600" />
              {t('nav.search')}
            </NavLink>
            <NavLink to="/stores" className={navLinkClass}>
              <MapPin className="w-4 h-4 text-emerald-600" />
              {t('nav.stores')}
            </NavLink>
            <NavLink to="/crop-prices" className={navLinkClass}>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              {t('nav.cropPrices')}
            </NavLink>
            <NavLink to="/machinery" className={`${navLinkClass} whitespace-nowrap`}>
              <Tractor className="w-4 h-4 text-emerald-600" />
              Machinery
            </NavLink>

            {/* Role specific dashboard shortcuts */}
            {isAuthenticated && user?.role === 'farmer' && (
              <NavLink to="/farmer-dashboard" className={navLinkClass}>
                <LayoutDashboard className="w-4 h-4 text-[#1F6F43]" />
                {t('nav.dashboard')}
              </NavLink>
            )}

            {isAuthenticated && user?.role === 'farmer' && (
              <NavLink to="/my-bookings" className={`${navLinkClass} whitespace-nowrap`}>
                <CalendarCheck className="w-4 h-4 text-[#1F6F43]" />
                Bookings
              </NavLink>
            )}

            {isAuthenticated && user?.role === 'machine_owner' && (
              <NavLink to="/machine-owner/dashboard" className={`${navLinkClass} whitespace-nowrap`}>
                <Tractor className="w-4 h-4 text-amber-600" />
                My Machines
              </NavLink>
            )}

            {isAuthenticated && user?.role === 'store_owner' && (
              <NavLink to="/owner-dashboard" className={navLinkClass}>
                <Store className="w-4 h-4 text-amber-600" />
                {t('nav.inventory')}
              </NavLink>
            )}

            {isAuthenticated && user?.role === 'admin' && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                {t('nav.admin')}
              </NavLink>
            )}
          </nav>

          {/* Desktop Auth & Profile */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <NotificationBell />
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all text-sm font-medium text-slate-700"
                >
                  <div className="w-7 h-7 rounded-full bg-[#1F6F43] text-white flex items-center justify-center font-bold text-xs uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <div className="text-left leading-tight hidden lg:block">
                    <div className="text-xs font-semibold text-slate-800 line-clamp-1">{user.name.split(' ')[0]}</div>
                    <div className="text-[10px] text-slate-500 capitalize">{user.role.replace('_', ' ')}</div>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title={t('nav.logout')}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-semibold text-[#1F6F43] hover:bg-emerald-50 rounded-lg transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#1F6F43] hover:bg-[#1B3A2D] rounded-lg shadow-sm transition-all"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-xl animate-fade-in">
          <NavLink
            to={isAuthenticated ? '/home' : '/'}
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClass}
          >
            {t('nav.home')}
          </NavLink>
          <NavLink
            to="/search"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClass}
          >
            <Search className="w-5 h-5 text-emerald-600" />
            {t('nav.search')}
          </NavLink>
          <NavLink
            to="/stores"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClass}
          >
            <MapPin className="w-5 h-5 text-emerald-600" />
            {t('nav.stores')}
          </NavLink>
          <NavLink
            to="/crop-prices"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClass}
          >
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            {t('nav.cropPrices')}
          </NavLink>
          <NavLink
            to="/machinery"
            onClick={() => setMobileMenuOpen(false)}
            className={mobileNavLinkClass}
          >
            <Tractor className="w-5 h-5 text-emerald-600" />
            Book Farm Machinery
          </NavLink>

          {isAuthenticated && user?.role === 'farmer' && (
            <NavLink
              to="/farmer-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <LayoutDashboard className="w-5 h-5 text-[#1F6F43]" />
              {t('nav.dashboard')}
            </NavLink>
          )}

          {isAuthenticated && user?.role === 'farmer' && (
            <NavLink
              to="/my-bookings"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <CalendarCheck className="w-5 h-5 text-[#1F6F43]" />
              My Machinery Bookings
            </NavLink>
          )}

          {isAuthenticated && user?.role === 'machine_owner' && (
            <NavLink
              to="/machine-owner/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <Tractor className="w-5 h-5 text-amber-600" />
              My Machines & Bookings
            </NavLink>
          )}

          {isAuthenticated && user?.role === 'store_owner' && (
            <NavLink
              to="/owner-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <Store className="w-5 h-5 text-amber-600" />
              {t('nav.inventory')}
            </NavLink>
          )}

          {isAuthenticated && user?.role === 'admin' && (
            <NavLink
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass}
            >
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              {t('nav.admin')}
            </NavLink>
          )}

          <div className="pt-3 border-t border-slate-200 mt-2">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 text-slate-800 font-semibold"
                >
                  <User className="w-5 h-5 text-emerald-600" />
                  <span>{user.name} ({user.role})</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 font-semibold hover:bg-red-50 text-left"
                >
                  <LogOut className="w-5 h-5" />
                  <span>{t('nav.logout')}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center font-bold text-[#1F6F43] bg-emerald-50 rounded-xl"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 text-center font-bold text-white bg-[#1F6F43] rounded-xl shadow-md"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
