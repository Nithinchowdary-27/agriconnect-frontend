import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  Search, 
  MapPin, 
  TrendingUp, 
  PhoneCall, 
  Clock, 
  X, 
  ArrowRight, 
  AlertCircle,
  Tag,
  ShieldCheck,
  CheckCircle2,
  Tractor
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import { formatCurrency } from '../utils/formatters';

export default function FarmerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [recentSearches, setRecentSearches] = useState([]);
  const [nearbyStoreCount, setNearbyStoreCount] = useState(0);
  const [todayPaddyRate, setTodayPaddyRate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load recent searches from localStorage
    try {
      const stored = localStorage.getItem('agri_recent_searches');
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      } else {
        // Seed default helpful searches
        const defaults = ['Urea 45kg', 'DAP 50kg', 'BPT Paddy Seeds', 'Knapsack Sprayer'];
        setRecentSearches(defaults);
        localStorage.setItem('agri_recent_searches', JSON.stringify(defaults));
      }
    } catch (e) {
      console.error(e);
    }

    // Load summary metrics
    async function fetchSummary() {
      try {
        const [stores, cropData] = await Promise.all([
          api.getNearbyStores({ userLat: 17.3850, userLng: 78.4867 }),
          api.getCropPrices({ crop: 'Paddy' })
        ]);

        setNearbyStoreCount(stores.length);
        if (cropData.prices && cropData.prices.length > 0) {
          setTodayPaddyRate(cropData.highestPrice);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchSummary();
  }, []);

  const handleClearSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('agri_recent_searches');
  };

  const handleReSearch = (query) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Greeting Banner */}
      <div className="bg-gradient-to-r from-[#1B3A2D] via-[#1F6F43] to-[#2d8b58] rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-semibold text-emerald-200 mb-3">
            <Sprout className="w-3.5 h-3.5 text-amber-300" />
            <span>Rythu Seva Portal • Telangana</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            నమస్తే (Namaste), {user?.name || 'Farmer'}!
          </h1>
          <p className="text-emerald-100/80 text-sm mt-1 max-w-xl">
            Welcome to your smart agriculture hub. Check certified seed prices, locate stock nearby, or track live Telangana APMC rates.
          </p>
        </div>
      </div>

      {/* Quick Action Tiles */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Farmer Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/search"
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#1F6F43] flex items-center justify-center font-bold text-xl group-hover:scale-105 transition-transform">
                <Search className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Search Agri Products</h3>
                <p className="text-xs text-slate-500 mt-0.5">Compare prices & stock</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-[#1F6F43] group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/stores"
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xl group-hover:scale-105 transition-transform">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Nearby Stores Map</h3>
                <p className="text-xs text-slate-500 mt-0.5">{nearbyStoreCount} stores in reach</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/crop-prices"
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-xl group-hover:scale-105 transition-transform">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">APMC Market Rates</h3>
                <p className="text-xs text-slate-500 mt-0.5">Paddy, Cotton, Chilli & Maize</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/machinery"
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-[#1F6F43] flex items-center justify-center font-bold text-xl group-hover:scale-105 transition-transform">
                <Tractor className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm">Book Farm Machinery</h3>
                <p className="text-xs text-slate-500 mt-0.5">Harvesters, tractors & more</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-[#1F6F43] group-hover:translate-x-1 transition-all" />
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Today's High APMC Price */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>TODAY'S HIGHEST PADDY RATE</span>
            <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">Live APMC</span>
          </div>
          <div className="text-3xl font-black text-[#1F6F43]">
            {todayPaddyRate ? formatCurrency(todayPaddyRate) : '₹2,410'}
            <span className="text-xs text-slate-500 font-normal"> / quintal</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Recorded at Bowenpally & Suryapet AMC for BPT Fine variety.
          </p>
          <Link
            to="/crop-prices"
            className="inline-block mt-3 text-xs font-bold text-[#1F6F43] hover:underline"
          >
            View all 6 Mandis →
          </Link>
        </div>

        {/* Card 2: Government Subsidized Urea Info */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>FERTILIZER PRICE CAP</span>
            <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded">Govt Regulated</span>
          </div>
          <div className="text-3xl font-black text-slate-800">
            ₹266.50
            <span className="text-xs text-slate-500 font-normal"> / 45kg bag</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Official maximum retail price for Neem Coated Urea. Never pay extra to dealers.
          </p>
          <Link
            to="/search?q=Neem+Coated+Urea"
            className="inline-block mt-3 text-xs font-bold text-[#1F6F43] hover:underline"
          >
            Find in-stock stores →
          </Link>
        </div>

        {/* Card 3: Kisan Assistance Helpline */}
        <div className="bg-emerald-50/70 p-5 rounded-2xl border border-emerald-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 mb-2">
              <PhoneCall className="w-4 h-4 text-[#1F6F43]" />
              <span>TOLL-FREE FARMER HELPLINE</span>
            </div>
            <div className="text-xl font-black text-[#1B3A2D]">
              1800-180-1551
            </div>
            <p className="text-xs text-emerald-800/80 mt-1">
              Connect with agriculture extension officers for pest control and crop advice in Telugu, English or Hindi.
            </p>
          </div>
          <a
            href="tel:18001801551"
            className="mt-3 inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-[#1F6F43] text-white text-xs font-bold rounded-xl hover:bg-[#1B3A2D] transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call Helpline Now</span>
          </a>
        </div>
      </div>

      {/* Recent Searches (Saved in localStorage) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <h3 className="font-bold text-slate-900 text-sm">Your Recent Searches</h3>
          </div>
          {recentSearches.length > 0 && (
            <button
              onClick={handleClearSearches}
              className="text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors"
            >
              Clear All
            </button>
          )}
        </div>

        {recentSearches.length === 0 ? (
          <p className="text-xs text-slate-400 py-3">No recent searches saved.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleReSearch(item)}
                className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-[#1F6F43] text-xs font-semibold transition-all flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span>{item}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
