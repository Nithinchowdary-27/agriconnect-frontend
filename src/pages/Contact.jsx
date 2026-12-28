import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Database, ArrowLeft } from 'lucide-react';

export default function Contact() {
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
          <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D]">
            Contact & Support
          </h1>
          <p className="text-sm text-slate-600">
            Reach out for AgriConnect listing support, data corrections, or technical issues.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-2">
            <div className="flex items-center gap-2 text-[#1F6F43] font-bold text-sm">
              <Phone className="w-4 h-4" />
              <span>Kisan Call Center (Public Helpline)</span>
            </div>
            <p className="text-xs text-slate-600">
              For crop advisory, pest queries, and agricultural scheme information (24/7 toll-free):
            </p>
            <a
              href="tel:18001801551"
              className="inline-block text-lg font-black text-[#1B3A2D] hover:text-[#1F6F43]"
            >
              1800-180-1551
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <Mail className="w-4 h-4 text-[#1F6F43]" />
              <span>AgriConnect Platform Support</span>
            </div>
            {supportEmail ? (
              <>
                <p className="text-xs text-slate-600">
                  For store onboarding, listing updates, or bug reports:
                </p>
                <a
                  href={`mailto:${supportEmail}`}
                  className="inline-block text-sm font-bold text-[#1F6F43] hover:underline break-all"
                >
                  {supportEmail}
                </a>
              </>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                Store owners can submit listings directly through the{' '}
                <Link to="/register" className="text-[#1F6F43] font-semibold underline">
                  Register page
                </Link>{' '}
                for admin review. Public email support details will be published here shortly.
              </p>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <MapPin className="w-4 h-4 text-[#1F6F43]" />
              <span>Service Region</span>
            </div>
            <p className="text-sm font-semibold text-slate-800">Hyderabad, Telangana, India</p>
            <p className="text-xs text-slate-600">
              Focused on agricultural inputs and APMC market yards across Telangana.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <Database className="w-4 h-4 text-[#1F6F43]" />
              <span>Mandi Price Data Attribution</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Daily commodity prices are synchronized from Agmarknet open datasets published on{' '}
              <span className="font-semibold text-slate-800">data.gov.in</span>. AgriConnect is an
              independent platform and is not affiliated with any government agency.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
