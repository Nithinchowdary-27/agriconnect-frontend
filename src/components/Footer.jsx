import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Phone, Mail, MapPin, ExternalLink, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#1B3A2D] text-slate-300 pt-12 pb-8 border-t border-emerald-950 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-emerald-900/60">
          {/* Column 1: Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#1F6F43] flex items-center justify-center text-white">
                <Sprout className="w-5 h-5 text-emerald-300" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">AgriConnect</span>
            </div>
            <p className="text-sm text-emerald-100/70 leading-relaxed">
              Empowering farmers across Telangana with direct price transparency, genuine seed & fertilizer stock lookup, and verified APMC market rates.
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-[#152e24] px-3 py-1.5 rounded-lg w-fit">
              <Shield className="w-4 h-4 shrink-0" />
              <span>Certified Agri Dealer Verification</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Quick Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/search" className="hover:text-emerald-400 transition-colors">
                  Find Agro Products
                </Link>
              </li>
              <li>
                <Link to="/stores" className="hover:text-emerald-400 transition-colors">
                  Nearby Fertilizer Stores
                </Link>
              </li>
              <li>
                <Link to="/crop-prices" className="hover:text-emerald-400 transition-colors">
                  APMC Mandi Crop Prices
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-emerald-400 transition-colors">
                  Store Owner Login / Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Agricultural Categories */}
          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Input Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/search?category=Fertilizer" className="hover:text-emerald-400 transition-colors">
                  Neem Urea & Complex DAP
                </Link>
              </li>
              <li>
                <Link to="/search?category=Pesticide" className="hover:text-emerald-400 transition-colors">
                  Bio-pesticides & Fungicides
                </Link>
              </li>
              <li>
                <Link to="/search?category=Seed" className="hover:text-emerald-400 transition-colors">
                  Paddy, Cotton & Maize Seeds
                </Link>
              </li>
              <li>
                <Link to="/search?category=Farm Essentials" className="hover:text-emerald-400 transition-colors">
                  Sprayers & Drip Irrigation
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Emergency Contacts & Helplines */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Farmer Support</h4>
            <div className="flex items-start gap-3 text-sm">
              <Phone className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-slate-400">Kisan Call Center (24/7)</div>
                <a href="tel:18001801551" className="text-white font-semibold hover:text-amber-300">
                  1800-180-1551 (Toll-Free)
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <Mail className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-slate-400">AgriConnect Support</div>
                <span className="text-white">support@agriconnect.ts.gov.in</span>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-slate-400">Regional HQ</div>
                <span className="text-white">Rythu Samakhya Bhavan, Hyderabad</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-emerald-200/60 gap-3">
          <p>© {new Date().getFullYear()} AgriConnect Platform. Designed for Telangana Agriculture Ecosystem.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              Data synchronized with mock state & REST API ready
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
