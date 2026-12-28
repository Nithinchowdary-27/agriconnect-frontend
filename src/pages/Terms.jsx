import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft } from 'lucide-react';

export default function Terms() {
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
            <FileText className="w-3.5 h-3.5" />
            <span>Terms of Use</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D]">
            Terms of Use
          </h1>
          <p className="text-xs text-slate-500">Last updated: December 28, 2026</p>
        </div>

        <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Independent Platform</h2>
            <p>
              AgriConnect is an independent agriculture information platform built for farmers and
              local agro dealers in Telangana. It is not a government portal and is not officially
              affiliated with or endorsed by any government department.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Crop Market Prices</h2>
            <p>
              Mandi rates shown on AgriConnect are sourced primarily from Agmarknet (
              <span className="font-semibold">data.gov.in</span>) and may occasionally include
              admin-entered records. All prices are indicative only. Actual auction prices at APMC
              yards depend on crop moisture, quality grading, arrivals, and local market conditions.
              Always verify rates at the market yard before selling.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Store Listings & Inventory</h2>
            <p>
              Input prices and stock counts are entered by registered store owners. Admin approval
              on AgriConnect only indicates a reviewed platform listing and does not constitute a
              government license check, product warranty, or quality guarantee. Confirm product
              details, pricing, and valid billing directly with the store before purchase.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. Acceptable Use</h2>
            <p>
              Users agree to provide accurate registration details and not misuse the platform,
              attempt unauthorized access, scrape data excessively, or publish misleading store
              pricing. Accounts violating these terms may be suspended or removed.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">5. Changes to Terms</h2>
            <p>
              We may update these terms as new features roll out. Continued use of AgriConnect
              after updates are published constitutes acceptance of the revised terms.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
