import React from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Calendar,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Tractor,
  Scale,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  SOIL_BADGE_LABELS,
  buildTelUrl,
  buildWhatsAppUrl,
  formatInr,
  getMachineRateSummary,
  getPrimaryMachineImage
} from '../../utils/machineryConstants';

export default function MachineCard({
  machine,
  isCompared = false,
  onToggleCompare,
  bookingQuery = ''
}) {
  const imageUrl = getPrimaryMachineImage(machine);
  const provider = machine.provider || {};
  const rates = getMachineRateSummary(machine);
  const waMessage = `Namaskaram, I saw "${machine.title}" on AgriConnect. Is it available for booking?`;
  const detailPath = `/machinery/${machine.machine_id}${bookingQuery ? `?${bookingQuery}` : ''}`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col">
      {/* Photo header */}
      <div className="relative h-44 bg-gradient-to-br from-emerald-50 to-emerald-100/70 flex items-center justify-center overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={machine.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <Tractor className="w-16 h-16 text-[#1F6F43]/40" />
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#1B3A2D] text-[11px] font-bold shadow-sm">
            {CATEGORY_LABELS[machine.category] || machine.category}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#1B3A2D]/90 text-white text-[11px] font-semibold">
            {SOIL_BADGE_LABELS[machine.soil_type] || 'Wet & Dry'}
          </span>
        </div>

        {onToggleCompare && (
          <button
            type="button"
            onClick={() => onToggleCompare(machine)}
            className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm transition-colors ${
              isCompared
                ? 'bg-[#1F6F43] text-white'
                : 'bg-white/95 text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <Scale className="w-3 h-3" />
            {isCompared ? 'Added' : 'Compare'}
          </button>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div>
          <h3 className="text-base font-black text-[#1B3A2D] leading-snug line-clamp-2">
            {machine.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
            <span className="font-semibold text-slate-700 inline-flex items-center gap-1">
              {provider.business_name || 'Verified Operator'}
              {provider.approval_status === 'approved' && (
                <BadgeCheck className="w-4 h-4 text-[#1F6F43]" title="Verified Owner" />
              )}
            </span>
            {Number(provider.reviews_count) > 0 && (
              <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {Number(provider.avg_rating).toFixed(1)} ({provider.reviews_count})
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#1F6F43]" />
            {provider.district || 'Telangana'}
            {machine.distance_km != null && (
              <strong className="text-[#1B3A2D]"> • {machine.distance_km} km</strong>
            )}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
            <Calendar className="w-3 h-3" />
            {machine.min_advance_days > 0
              ? `Book ${machine.min_advance_days}d ahead`
              : 'Same-day OK'}
          </span>
        </div>

        {/* Slot availability badge when date filter active */}
        {typeof machine.is_available_for_slot === 'boolean' && (
          <div
            className={`flex items-start gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold ${
              machine.is_available_for_slot
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
            }`}
          >
            {machine.is_available_for_slot ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>Available for selected date</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>{machine.unavailable_reason || 'Unavailable for this slot'}</span>
              </>
            )}
          </div>
        )}

        {/* Rates */}
        <div className="rounded-xl bg-emerald-50/60 border border-emerald-100 px-3 py-2.5 space-y-1">
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-black text-[#1F6F43]">
            {rates.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </div>
          <div className="text-[11px] text-slate-600">
            Min area: <strong>{machine.min_acres || 0} acres</strong>
            {Number(machine.transport_charge) > 0 && (
              <> • Shifting: <strong>{formatInr(machine.transport_charge)}</strong></>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-auto pt-1 grid grid-cols-1 gap-2">
          <Link
            to={detailPath}
            className="w-full py-2.5 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold text-center transition-colors"
          >
            View Details & Book
          </Link>
          <div className="grid grid-cols-2 gap-2">
            <a
              href={buildTelUrl(provider.contact_phone)}
              className="py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#1F6F43]" />
              Call
            </a>
            <a
              href={buildWhatsAppUrl(provider.contact_phone, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/70 text-[#1F6F43] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
