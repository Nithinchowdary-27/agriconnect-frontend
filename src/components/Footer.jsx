import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Phone, Mail, MapPin, Shield } from 'lucide-react';

export default function Footer() {
  const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL || '';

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
              Helping farmers across Telangana compare local seed and fertilizer prices and check
              indicative APMC mandi rates sourced from Agmarknet (data.gov.in).
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-300 bg-[#152e24] px-3 py-1.5 rounded-lg w-fit">
              <Shield className="w-4 h-4 shrink-0" />
              <span>Admin-Reviewed Store Listings</span>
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
                <Link to="/machinery" className="hover:text-emerald-400 transition-colors">
                  Book Farm Machinery
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-emerald-400 transition-colors">
                  Store Owner Login / Registration
                </Link>
              </li>
              <li>
                <Link to="/machine-owner" className="hover:text-emerald-400 transition-colors">
                  Machine Owner Portal / Login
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

          {/* Column 4: Farmer Support */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Support & Info</h4>
            <div className="flex items-start gap-3 text-sm">
              <Phone className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-slate-400">Kisan Call Center (24/7 Public Helpline)</div>
                <a href="tel:18001801551" className="text-white font-semibold hover:text-amber-300">
                  1800-180-1551 (Toll-Free)
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <Mail className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-slate-400">AgriConnect Support</div>
                {supportEmail ? (
                  <a href={`mailto:${supportEmail}`} className="text-white hover:text-amber-300 break-all">
                    {supportEmail}
                  </a>
                ) : (
                  <Link to="/contact" className="text-white hover:text-amber-300 underline decoration-dotted">
                    View Contact Details
                  </Link>
                )}
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
              <div>
                <div className="text-xs text-slate-400">Service Region</div>
                <span className="text-white">Hyderabad, Telangana</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-emerald-200/70 gap-3">
          <p>© {new Date().getFullYear()} AgriConnect. Independent platform for Telangana farmers.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Use</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
            <span className="text-emerald-200/60">Mandi Source: Agmarknet (data.gov.in)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
