import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';

export default function Privacy() {
  const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL || '';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F6F43] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-10 space-y-6">
        <div className="space-y-2 border-b border-slate-100 pb-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#1F6F43] text-xs font-bold uppercase">
            <Shield className="w-3.5 h-3.5" />
            <span>Privacy Policy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D]">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500">Last updated: December 28, 2026</p>
        </div>

        <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Information We Collect</h2>
            <p>
              When you register for an AgriConnect account, we collect your name, email address,
              phone number, account role (farmer or store owner), and a securely hashed password.
              Store owners also submit business listing details such as store name, address,
              district, state, pincode, contact phone, map coordinates, and inventory prices.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Optional Location (GPS) Usage</h2>
            <p>
              Location access is optional and only requested when you use distance-based features
              on product search, nearby stores, or crop market comparison. Coordinates are used to
              calculate distance to nearby agro stores and Telangana APMC markets. You can deny or
              revoke location access at any time in your browser settings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Local Storage & Authentication</h2>
            <p>
              AgriConnect stores essential values in your browser localStorage to keep you signed in
              and remember your preferred interface language (English, Telugu, or Hindi). Signing
              out clears your active session tokens from the browser.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. External Data Sources & Services</h2>
            <p>
              Daily mandi price records are fetched from public Agmarknet datasets on{' '}
              <span className="font-semibold">data.gov.in</span>. Interactive store maps use
              Leaflet with external map tile providers, which may receive standard browser network
              metadata when loading map tiles.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">5. Account Control & Deletion</h2>
            <p>
              You can update your profile name, phone number, or password from the Profile page at
              any time. For account deletion requests or privacy questions
              {supportEmail ? (
                <>
                  , email us at{' '}
                  <a href={`mailto:${supportEmail}`} className="text-[#1F6F43] font-semibold underline">
                    {supportEmail}
                  </a>
                  .
                </>
              ) : (
                <>, please visit the <Link to="/contact" className="text-[#1F6F43] font-semibold underline">Contact page</Link>.</>
              )}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
