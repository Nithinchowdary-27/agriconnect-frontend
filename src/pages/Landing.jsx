import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search,
  Camera,
  Upload,
  MapPin, 
  TrendingUp, 
  ShieldCheck, 
  Store, 
  ArrowRight, 
  Sprout, 
  Award, 
  PhoneCall, 
  CheckCircle2, 
  BarChart3,
  BadgeIndianRupee,
  Tractor
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import * as api from '../services/api';

export default function Landing() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const heroCameraInputRef = useRef(null);
  const heroUploadInputRef = useRef(null);
  const [stats, setStats] = useState({ markets: 84, districts: 28, products: null });

  useEffect(() => {
    let active = true;
    Promise.allSettled([api.getMarkets(), api.getAllProducts()]).then(([mRes, pRes]) => {
      if (!active) return;
      const markets = mRes.status === 'fulfilled' && Array.isArray(mRes.value) ? mRes.value : [];
      const products = pRes.status === 'fulfilled' && Array.isArray(pRes.value) ? pRes.value : [];
      const districtCount = new Set(markets.map((m) => m.district).filter(Boolean)).size;
      setStats({
        markets: markets.length || 84,
        districts: districtCount || 28,
        products: products.length > 0 ? (products.length >= 100 ? '100+' : products.length) : null
      });
    });
    return () => { active = false; };
  }, []);

  const handleHeroScanFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      navigate('/search', { state: { scanFile: file } });
    }
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const categories = [
    {
      name: t('categories.fertilizer'),
      desc: t('categories.fertilizerDesc'),
      icon: '🌱',
      query: 'Fertilizer',
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200'
    },
    {
      name: t('categories.pesticide'),
      desc: t('categories.pesticideDesc'),
      icon: '🛡️',
      query: 'Pesticide',
      color: 'bg-amber-50 text-amber-800 border-amber-200'
    },
    {
      name: t('categories.seed'),
      desc: t('categories.seedDesc'),
      icon: '🌾',
      query: 'Seed',
      color: 'bg-sky-50 text-sky-800 border-sky-200'
    },
    {
      name: t('categories.essentials'),
      desc: t('categories.essentialsDesc'),
      icon: '🚜',
      query: 'Farm Essentials',
      color: 'bg-indigo-50 text-indigo-800 border-indigo-200'
    }
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1F6F43]/10 via-[#1F6F43]/5 to-transparent pt-12 pb-20 border-b border-emerald-950/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 text-[#1F6F43] text-xs font-bold uppercase tracking-wider mb-6 shadow-sm">
            <Sprout className="w-4 h-4" />
            <span>{t('hero.badge')}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-[#1B3A2D] tracking-tight max-w-4xl mx-auto leading-tight">
            {t('hero.title')}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {t('hero.subtitle')}
          </p>

          {/* Quick Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-8 max-w-2xl mx-auto flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-2xl shadow-xl border border-slate-200"
          >
            <div className="flex-1 flex items-center px-3 gap-2">
              <Search className="w-5 h-5 text-emerald-600 shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('hero.searchPlaceholder')}
                className="w-full py-2.5 text-sm sm:text-base outline-none text-slate-800 placeholder-slate-400 font-medium"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 bg-[#1F6F43] hover:bg-[#1B3A2D] text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              <span>{t('hero.btnSearch')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Direct Camera & Upload Options */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
            <input
              ref={heroCameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleHeroScanFile}
            />
            <input
              ref={heroUploadInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="hidden"
              onChange={handleHeroScanFile}
            />
            <button
              type="button"
              onClick={() => heroCameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold shadow-sm transition-colors"
            >
              <Camera className="w-4 h-4 text-amber-600" />
              <span>{t('search.takePhoto')}</span>
            </button>
            <button
              type="button"
              onClick={() => heroUploadInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-xs font-bold shadow-sm transition-colors"
            >
              <Upload className="w-4 h-4 text-[#1F6F43]" />
              <span>{t('search.uploadPhoto')}</span>
            </button>
          </div>

          {/* Quick Links & CTA */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/stores"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-700 font-semibold text-xs border border-slate-200 hover:border-emerald-300 shadow-sm transition-all"
            >
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('hero.btnNearby')}</span>
            </Link>
            <Link
              to="/crop-prices"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-slate-700 font-semibold text-xs border border-slate-200 hover:border-emerald-300 shadow-sm transition-all"
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Telangana APMC Mandi Prices</span>
            </Link>
            <Link
              to="/machinery"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-[#1B3A2D] font-semibold text-xs border border-emerald-200 hover:border-[#1F6F43] shadow-sm transition-all"
            >
              <Tractor className="w-3.5 h-3.5 text-[#1F6F43]" />
              <span>Book Farm Machinery</span>
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-12 grid grid-cols-3 max-w-lg mx-auto bg-white/80 backdrop-blur rounded-2xl p-4 border border-slate-200 shadow-sm divide-x divide-slate-100">
            <div>
              <div className="text-xl sm:text-2xl font-black text-[#1F6F43]">{stats.districts}</div>
              <div className="text-[11px] sm:text-xs text-slate-500 font-medium">{t('hero.statsDistricts')}</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-[#1F6F43]">{stats.products ?? '—'}</div>
              <div className="text-[11px] sm:text-xs text-slate-500 font-medium">{t('hero.statsProducts')}</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-[#1F6F43]">{stats.markets}</div>
              <div className="text-[11px] sm:text-xs text-slate-500 font-medium">{t('hero.statsMarkets')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1B3A2D]">
            {t('categories.title')}
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            {t('categories.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.query}
              to={`/search?category=${encodeURIComponent(cat.query)}`}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                  {cat.icon}
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#1F6F43] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {cat.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#1F6F43]">
                <span>Browse Products</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#1B3A2D] rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden">
          <div className="relative z-10 max-w-3xl">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Designed For Telangana Farmers & Agro Traders
            </h2>
            <p className="text-emerald-100/80 text-sm sm:text-base mt-3 leading-relaxed">
              No more guesswork. Get actual stock availability from stores in Shamshabad, Medchal, Shadnagar, Ghatkesar, Sangareddy, and beyond.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-10 relative z-10">
            <div className="bg-[#152e24] p-5 rounded-2xl border border-emerald-900/80">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center mb-3">
                <BadgeIndianRupee className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-white">Compare Store Prices</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Check prices of Urea, DAP, and hybrid seeds side by side to purchase at the lowest rates.
              </p>
            </div>

            <div className="bg-[#152e24] p-5 rounded-2xl border border-emerald-900/80">
              <div className="w-10 h-10 rounded-xl bg-sky-400/20 text-sky-400 flex items-center justify-center mb-3">
                <MapPin className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-white">Distance & Navigation</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Haversine formula computes real-world distance with 1-click Google Maps driving directions.
              </p>
            </div>

            <div className="bg-[#152e24] p-5 rounded-2xl border border-emerald-900/80">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/20 text-emerald-400 flex items-center justify-center mb-3">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-base text-white">APMC Mandi Intelligence</h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Live interactive charts comparing Paddy, Cotton, Chilli, and Maize across Warangal, Suryapet & Khammam.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Box */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1F6F43]">Store Owner Portal</span>
              <h3 className="text-2xl font-extrabold text-slate-900 mt-1">Are you an Agricultural Store Owner?</h3>
              <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                Register your fertilizer, seed, or pesticide shop to reach farmers across your district. Update daily stock and prices effortlessly.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register?role=store_owner"
                className="flex-1 sm:flex-none px-6 py-3 bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold rounded-xl shadow-md text-center transition-all"
              >
                Register My Store
              </Link>
              <Link
                to="/login"
                className="flex-1 sm:flex-none px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold rounded-xl text-center transition-all"
              >
                Store Sign In
              </Link>
            </div>
          </div>
          <div className="bg-gradient-to-br from-[#1B3A2D] to-[#1F6F43] rounded-3xl border border-emerald-800 shadow-md p-6 sm:p-8 text-white flex flex-col justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Tractor className="w-3.5 h-3.5" /> Machine Owner Portal
              </span>
              <h3 className="text-2xl font-extrabold text-white mt-1">Own a Harvester, Tractor or Rotavator?</h3>
              <p className="text-emerald-100/90 text-sm mt-2 leading-relaxed">
                List your machinery with per-acre, hourly, or daily rates. Receive advance farmer bookings with exact field GPS pins and manage availability.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/register?role=machine_owner"
                className="flex-1 sm:flex-none px-6 py-3 bg-white hover:bg-emerald-50 text-[#1B3A2D] text-sm font-extrabold rounded-xl shadow-md text-center transition-all"
              >
                Register My Machines
              </Link>
              <Link
                to="/machine-owner"
                className="flex-1 sm:flex-none px-6 py-3 bg-white/15 hover:bg-white/25 text-white border border-white/30 text-sm font-bold rounded-xl text-center transition-all"
              >
                Owner Portal Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
