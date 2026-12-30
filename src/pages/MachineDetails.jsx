import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  CloudRain,
  AlertTriangle,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
  Star,
  Sun,
  Tractor
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { machineryApi } from '../services/machineryApi';
import LocationPicker from '../components/machinery/LocationPicker';
import {
  CATEGORY_LABELS,
  COMMON_CROPS,
  SOIL_BADGE_LABELS,
  PRICING_UNIT_LABELS,
  BOOKING_TIME_SLOTS,
  getTodayIstDate,
  addDaysToIsoDate,
  buildIstSlotIso,
  formatIstDateTime,
  formatInr,
  buildTelUrl,
  buildWhatsAppUrl,
  buildGoogleMapsUrl
} from '../utils/machineryConstants';

export default function MachineDetails() {
  const { machineId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [machine, setMachine] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [busyWindows, setBusyWindows] = useState([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Booking form state (seeded from search query string)
  const [pricingUnit, setPricingUnit] = useState(searchParams.get('unit') || 'per_acre');
  const [cropType, setCropType] = useState(searchParams.get('crop') || 'Paddy');
  const [acres, setAcres] = useState(searchParams.get('acres') || '2');
  const [startDate, setStartDate] = useState(searchParams.get('date') || '');
  const [slotId, setSlotId] = useState(searchParams.get('slot') || 'morning');
  const [startTime, setStartTime] = useState('06:00');
  const [endTime, setEndTime] = useState('10:00');
  const [numDays, setNumDays] = useState(1);
  const [fieldLat, setFieldLat] = useState(searchParams.get('lat') || '');
  const [fieldLng, setFieldLng] = useState(searchParams.get('lng') || '');
  const [fieldAddress, setFieldAddress] = useState('');
  const [fieldNote, setFieldNote] = useState('');
  const [farmerPhone, setFarmerPhone] = useState(user?.phone || '');
  const [emergencyContact, setEmergencyContact] = useState('');

  const [estimate, setEstimate] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const reqSeqRef = useRef(0);

  const todayIst = useMemo(() => getTodayIstDate(), []);

  useEffect(() => {
    if (user?.phone && !farmerPhone) setFarmerPhone(user.phone);
  }, [user, farmerPhone]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await machineryApi.getMachineDetails(machineId);
        if (!active) return;
        const m = data.machine;
        setMachine(m);
        setReviews(data.reviews || []);
        setBusyWindows(data.busy_windows || []);

        // Choose a supported pricing unit
        const supported = [];
        if (m.price_per_acre != null) supported.push('per_acre');
        if (m.price_per_hour != null) supported.push('per_hour');
        if (m.price_per_day != null) supported.push('per_day');
        const paramUnit = searchParams.get('unit');
        setPricingUnit(supported.includes(paramUnit) ? paramUnit : supported[0] || 'per_acre');

        // Default date respects machine's min_advance_days
        const minDate = m.earliest_booking_date || addDaysToIsoDate(todayIst, m.min_advance_days ?? 2);
        const paramDate = searchParams.get('date');
        setStartDate(paramDate && paramDate >= todayIst ? paramDate : minDate);

        if (!searchParams.get('acres') && Number(m.min_acres) > 2) {
          setAcres(String(m.min_acres));
        }
      } catch (err) {
        if (active) {
          setLoadError(
            err?.response?.data?.message || err?.message || 'Machine not found.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [machineId, searchParams, todayIst]);

  const supportedUnits = useMemo(() => {
    if (!machine) return [];
    const list = [];
    if (machine.price_per_acre != null) list.push('per_acre');
    if (machine.price_per_hour != null) list.push('per_hour');
    if (machine.price_per_day != null) list.push('per_day');
    return list;
  }, [machine]);

  const slotIsos = useMemo(() => {
    if (!startDate) return null;
    if (pricingUnit === 'per_hour') {
      return buildIstSlotIso(startDate, startTime, startDate, endTime);
    }
    if (pricingUnit === 'per_day') {
      const days = Math.max(1, Math.min(15, Number(numDays) || 1));
      const endDate = addDaysToIsoDate(startDate, days - 1);
      return buildIstSlotIso(startDate, '06:00', endDate, '18:00');
    }
    const slot = BOOKING_TIME_SLOTS.find((s) => s.id === slotId) || BOOKING_TIME_SLOTS[0];
    return buildIstSlotIso(startDate, slot.startTime, startDate, slot.endTime);
  }, [startDate, pricingUnit, startTime, endTime, numDays, slotId]);

  // Live backend quote estimator
  useEffect(() => {
    if (!machine || !slotIsos || !pricingUnit) return;
    if (pricingUnit === 'per_acre' && (!acres || Number(acres) <= 0)) {
      setEstimate(null);
      return;
    }

    const seq = ++reqSeqRef.current;
    const timer = setTimeout(async () => {
      setEstimating(true);
      setEstimateError('');
      try {
        const payload = {
          pricing_unit: pricingUnit,
          acres: pricingUnit === 'per_acre' ? Number(acres) : null,
          booking_start: slotIsos.startIso,
          booking_end: slotIsos.endIso
        };
        if (fieldLat !== '' && fieldLng !== '') {
          payload.field_lat = Number(fieldLat);
          payload.field_lng = Number(fieldLng);
        }
        const est = await machineryApi.estimateQuote(machine.machine_id, payload);
        if (seq === reqSeqRef.current) setEstimate(est);
      } catch (err) {
        if (seq === reqSeqRef.current) {
          setEstimate(null);
          setEstimateError(
            err?.response?.data?.message || err?.message || 'Could not calculate quote.'
          );
        }
      } finally {
        if (seq === reqSeqRef.current) setEstimating(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [machine, slotIsos, pricingUnit, acres, fieldLat, fieldLng]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'farmer' && user?.role !== 'admin') {
      showToast('Please sign in with a Farmer account to book machinery.', 'error');
      return;
    }
    if (fieldLat === '' || fieldLng === '' || !Number.isFinite(Number(fieldLat)) || !Number.isFinite(Number(fieldLng))) {
      showToast('Please capture your field GPS location or paste Google Maps link.', 'error');
      return;
    }
    if (!farmerPhone.trim()) {
      showToast('Please enter your contact mobile number.', 'error');
      return;
    }
    if (!slotIsos) return;

    setSubmitting(true);
    try {
      const booking = await machineryApi.createBooking({
        machine_id: machine.machine_id,
        crop_type: cropType,
        acres: pricingUnit === 'per_acre' ? Number(acres) : acres ? Number(acres) : null,
        pricing_unit: pricingUnit,
        booking_start: slotIsos.startIso,
        booking_end: slotIsos.endIso,
        field_lat: Number(fieldLat),
        field_lng: Number(fieldLng),
        field_address: fieldAddress.trim() || null,
        field_note: fieldNote.trim() || null,
        farmer_phone: farmerPhone,
        emergency_contact: emergencyContact.trim() || null
      });
      setConfirmedBooking(booking);
      showToast(`Booking request submitted! ID: ${booking?.booking_code || ''}`, 'success');
    } catch (err) {
      showToast(
        err?.response?.data?.message || err?.message || 'Booking failed. Please try again.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#1F6F43]" />
        <span className="text-sm font-semibold">Loading machine details...</span>
      </div>
    );
  }

  if (loadError || !machine) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700 font-semibold">
          {loadError || 'Machine not found.'}
        </div>
        <Link
          to="/machinery"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1F6F43] text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Machinery
        </Link>
      </div>
    );
  }

  const provider = machine.provider || {};
  const images = machine.images || [];
  const activeImg = images[activeImageIdx] || null;
  const urgentWaMsg = `Urgent booking inquiry for "${machine.title}" on ${startDate || todayIst} (${cropType}, ${acres} acres). Please confirm availability.`;

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white rounded-3xl border border-emerald-200 shadow-lg p-6 sm:p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#1F6F43] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#1B3A2D]">Booking Request Sent!</h1>
            <p className="text-sm text-slate-600 mt-1">
              The machine owner has been notified. You will receive updates when they accept.
            </p>
          </div>
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Booking ID</span>
              <span className="font-black text-[#1B3A2D]">{confirmedBooking.booking_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Machine</span>
              <span className="font-bold text-slate-800">{machine.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Date & Time</span>
              <span className="font-semibold text-slate-800">
                {formatIstDateTime(confirmedBooking.booking_start)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Estimated Total</span>
              <span className="font-black text-[#1F6F43] text-base">
                {formatInr(confirmedBooking.estimated_total)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 pt-1">
              Payment is made directly to the operator after work. Free cancellation up to 24 hours before the slot.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <a
              href={buildTelUrl(provider.contact_phone)}
              className="py-3 rounded-xl border border-slate-200 font-bold text-sm text-slate-800 flex items-center justify-center gap-2 hover:bg-slate-50"
            >
              <Phone className="w-4 h-4 text-[#1F6F43]" />
              Call Owner
            </a>
            <a
              href={buildWhatsAppUrl(
                provider.contact_phone,
                `Namaskaram, I submitted Booking ${confirmedBooking.booking_code} on AgriConnect for "${machine.title}".`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 rounded-xl border border-emerald-200 bg-emerald-50 font-bold text-sm text-[#1F6F43] flex items-center justify-center gap-2 hover:bg-emerald-100"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>
          <Link
            to="/my-bookings"
            className="block w-full py-3 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white font-bold text-sm"
          >
            Track in My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <Link
        to="/machinery"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1F6F43] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Machinery Search
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Photos, Specs, Owner Info, Reviews */}
        <div className="lg:col-span-7 space-y-5">
          {/* Gallery */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="h-64 sm:h-80 bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center relative">
              {activeImg ? (
                <img
                  src={activeImg.public_url}
                  alt={machine.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Tractor className="w-24 h-24 text-[#1F6F43]/35" />
              )}
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="px-3 py-1 rounded-full bg-white/95 text-[#1B3A2D] text-xs font-bold shadow">
                  {CATEGORY_LABELS[machine.category] || machine.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#1B3A2D]/90 text-white text-xs font-bold">
                  {SOIL_BADGE_LABELS[machine.soil_type] || 'Wet & Dry'}
                </span>
              </div>
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto bg-slate-50 border-t border-slate-100">
                {images.map((img, idx) => (
                  <button
                    key={img.image_id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 ${
                      idx === activeImageIdx ? 'border-[#1F6F43]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img.public_url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Details */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div>
              <h1 className="text-2xl font-black text-[#1B3A2D]">{machine.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600">
                {machine.brand && <span>Brand: <strong className="text-slate-800">{machine.brand}</strong></span>}
                {machine.model_name && <span>Model: <strong className="text-slate-800">{machine.model_name}</strong></span>}
                {machine.year_of_manufacture && (
                  <span>Year: <strong className="text-slate-800">{machine.year_of_manufacture}</strong></span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {machine.price_per_acre != null && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Per Acre</div>
                  <div className="text-lg font-black text-[#1F6F43]">{formatInr(machine.price_per_acre)}</div>
                </div>
              )}
              {machine.price_per_hour != null && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Per Hour</div>
                  <div className="text-lg font-black text-[#1F6F43]">{formatInr(machine.price_per_hour)}</div>
                </div>
              )}
              {machine.price_per_day != null && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Per Day</div>
                  <div className="text-lg font-black text-[#1F6F43]">{formatInr(machine.price_per_day)}</div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500 block">Min Area</span>
                <strong className="text-slate-800 text-sm">{machine.min_acres || 0} acres</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500 block">Shifting Charge</span>
                <strong className="text-slate-800 text-sm">{formatInr(machine.transport_charge || 0)}</strong>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <span className="text-slate-500 block">Advance Booking</span>
                <strong className="text-slate-800 text-sm">
                  {machine.min_advance_days > 0 ? `${machine.min_advance_days} days` : 'Same-day OK'}
                </strong>
              </div>
            </div>

            {Array.isArray(machine.suitable_crops) && machine.suitable_crops.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Suitable Crops</h3>
                <div className="flex flex-wrap gap-1.5">
                  {machine.suitable_crops.map((c) => (
                    <span
                      key={c}
                      className="px-3 py-1 rounded-full bg-emerald-50 text-[#1B3A2D] text-xs font-bold border border-emerald-100"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {machine.specs && Object.keys(machine.specs).length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Specifications</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(machine.specs).map(([k, v]) => (
                    <div key={k} className="rounded-xl border border-slate-100 px-3 py-2 flex justify-between gap-2">
                      <span className="text-slate-500 capitalize">{k.replace(/_/g, ' ')}</span>
                      <strong className="text-slate-800">{String(v)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Verified Owner Card */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-lg font-black text-[#1B3A2D]">{provider.business_name}</h2>
                  {provider.approval_status === 'approved' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-[#1F6F43] text-[11px] font-bold">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1F6F43]" />
                  {provider.address}, {provider.district} - {provider.pincode}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Serves within <strong>{provider.service_radius_km} km</strong>
                  {Array.isArray(provider.service_areas) && provider.service_areas.length > 0 && (
                    <> • {provider.service_areas.join(', ')}</>
                  )}
                </p>
              </div>
              {Number(provider.reviews_count) > 0 && (
                <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 font-black text-sm">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {Number(provider.avg_rating).toFixed(1)} ({provider.reviews_count})
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={buildTelUrl(provider.contact_phone)}
                className="flex-1 min-w-[130px] py-2.5 px-4 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                Call Owner
              </a>
              <a
                href={buildWhatsAppUrl(provider.contact_phone, urgentWaMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[130px] py-2.5 px-4 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#1F6F43] text-sm font-bold flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
              {provider.latitude != null && provider.longitude != null && (
                <a
                  href={buildGoogleMapsUrl(provider.latitude, provider.longitude)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-bold flex items-center justify-center gap-1.5"
                >
                  <MapPin className="w-4 h-4 text-[#1F6F43]" />
                  Map
                </a>
              )}
            </div>
            {provider.emergency_phone && (
              <div className="flex items-center gap-2 text-xs text-slate-600 rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Operator Emergency / Alternate Contact:{' '}
                  <a href={buildTelUrl(provider.emergency_phone)} className="font-bold text-[#1B3A2D] underline">
                    {provider.emergency_phone}
                  </a>
                </span>
              </div>
            )}
          </div>

          {/* Upcoming Busy Windows */}
          {busyWindows.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-3">
              <h3 className="text-sm font-black text-[#1B3A2D] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#1F6F43]" />
                Already Booked / Unavailable Slots
              </h3>
              <div className="space-y-2">
                {busyWindows.slice(0, 8).map((w, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 text-xs"
                  >
                    <span className="font-semibold text-slate-700">
                      {formatIstDateTime(w.start)} — {formatIstDateTime(w.end)}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold uppercase text-[10px]">
                      {w.reason}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-black text-[#1B3A2D]">
              Farmer Reviews ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Reviews appear after completed bookings.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {reviews.map((r) => (
                  <div key={r.review_id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-800">
                        {r.farmer?.name || 'Verified Farmer'}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-amber-600 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {r.rating}/5
                      </span>
                    </div>
                    {r.comment && <p className="text-xs text-slate-600 leading-relaxed">{r.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Booking Form + Live Quote */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <form
            onSubmit={handleBook}
            className="bg-white rounded-3xl border border-slate-200 shadow-md p-5 sm:p-6 space-y-4"
          >
            <div>
              <h2 className="text-lg font-black text-[#1B3A2D]">Request Booking</h2>
              <p className="text-xs text-slate-500">
                Free cancellation up to 24 hours before start. Pay directly after work.
              </p>
            </div>

            {/* Pricing Unit Selector */}
            {supportedUnits.length > 1 && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Billing Basis</label>
                <div className="grid grid-cols-3 gap-2">
                  {supportedUnits.map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setPricingUnit(unit)}
                      className={`py-2 px-2 rounded-xl border text-xs font-bold transition-all ${
                        pricingUnit === unit
                          ? 'bg-[#1F6F43] text-white border-[#1F6F43]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {PRICING_UNIT_LABELS[unit]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Crop Type *</label>
                <select
                  value={cropType}
                  onChange={(e) => setCropType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
                >
                  {COMMON_CROPS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Land Size (Acres) {pricingUnit === 'per_acre' ? '*' : ''}
                </label>
                <input
                  type="number"
                  step="0.25"
                  min={pricingUnit === 'per_acre' ? machine.min_acres || 0.25 : 0.25}
                  max={500}
                  required={pricingUnit === 'per_acre'}
                  value={acres}
                  onChange={(e) => setAcres(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Service Date * (Earliest: {machine.earliest_booking_date})
                </label>
                <input
                  type="date"
                  required
                  min={todayIst}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
                />
              </div>

              {pricingUnit === 'per_acre' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Time Slot *</label>
                  <select
                    value={slotId}
                    onChange={(e) => setSlotId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
                  >
                    {BOOKING_TIME_SLOTS.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {pricingUnit === 'per_hour' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                    <input
                      type="time"
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                    <input
                      type="time"
                      required
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                  </div>
                </div>
              )}

              {pricingUnit === 'per_day' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Number of Days</label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={numDays}
                    onChange={(e) => setNumDays(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              )}
            </div>

            {/* Live Quote & Weather Advisory */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#1B3A2D]">
                Estimated Rental Cost
              </div>
              {estimating ? (
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin text-[#1F6F43]" />
                  Calculating live quote & weather...
                </div>
              ) : estimateError ? (
                <div className="text-xs font-semibold text-red-600">{estimateError}</div>
              ) : estimate ? (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-700">
                    <span>
                      {formatInr(estimate.unit_rate)} × {estimate.billable_units}{' '}
                      {pricingUnit === 'per_acre' ? 'acre(s)' : pricingUnit === 'per_hour' ? 'hr(s)' : 'day(s)'}
                    </span>
                    <span className="font-bold">{formatInr(estimate.base_amount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Shifting / Transport</span>
                    <span className="font-bold">{formatInr(estimate.transport_charge)}</span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-200 pt-2 text-sm font-black text-[#1F6F43]">
                    <span>Estimated Total</span>
                    <span>{formatInr(estimate.estimated_total)}</span>
                  </div>

                  {estimate.weather_advisory && (
                    <div
                      className={`mt-2 flex items-start gap-2 rounded-xl px-2.5 py-2 text-[11px] font-medium ${
                        estimate.weather_advisory.level === 'high_rain'
                          ? 'bg-red-50 text-red-800 border border-red-200'
                          : estimate.weather_advisory.level === 'light_rain'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-white text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {estimate.weather_advisory.level === 'clear' ? (
                        <Sun className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                      ) : (
                        <CloudRain className="w-4 h-4 shrink-0 text-blue-600 mt-0.5" />
                      )}
                      <span>
                        <strong>{estimate.weather_advisory.precipitation_sum_mm} mm rain</strong> •{' '}
                        {estimate.weather_advisory.message}
                      </span>
                    </div>
                  )}

                  {estimate.conflict_reason && (
                    <div className="mt-2 rounded-xl bg-amber-50 border border-amber-300 p-2.5 text-amber-900 space-y-2">
                      <div className="flex items-start gap-1.5 font-semibold">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                        <span>{estimate.conflict_reason}</span>
                      </div>
                      {estimate.urgent_call_recommended && (
                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={buildTelUrl(provider.contact_phone)}
                            className="py-1.5 rounded-lg bg-[#1F6F43] text-white font-bold text-center"
                          >
                            Urgent Call
                          </a>
                          <a
                            href={buildWhatsAppUrl(provider.contact_phone, urgentWaMsg)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-1.5 rounded-lg bg-white border border-emerald-300 text-[#1F6F43] font-bold text-center"
                          >
                            WhatsApp
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-500">Select date and land size for quote.</div>
              )}
            </div>

            <LocationPicker
              lat={fieldLat}
              lng={fieldLng}
              address={fieldAddress}
              onChange={(next) => {
                setFieldLat(next.lat);
                setFieldLng(next.lng);
                setFieldAddress(next.address);
              }}
              label="Exact Field Location Pin"
              showDistrict={false}
              showAddress
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Mobile *</label>
                <input
                  type="tel"
                  required
                  value={farmerPhone}
                  onChange={(e) => setFarmerPhone(e.target.value)}
                  placeholder="10-digit number"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Emergency Phone</label>
                <input
                  type="tel"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Field Notes (Optional)</label>
              <textarea
                rows={2}
                value={fieldNote}
                onChange={(e) => setFieldNote(e.target.value)}
                placeholder="e.g., Muddy corner near canal, narrow road entry..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            {!isAuthenticated ? (
              <Link
                to="/login"
                className="block w-full py-3.5 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-center font-bold text-sm"
              >
                Sign In to Book Machinery
              </Link>
            ) : user?.role !== 'farmer' && user?.role !== 'admin' ? (
              <div className="rounded-xl bg-slate-100 p-3 text-xs font-semibold text-slate-700 text-center">
                Only Farmer accounts can submit booking requests.
              </div>
            ) : (
              <button
                type="submit"
                disabled={submitting || estimating || (estimate && !estimate.can_book)}
                className="w-full py-3.5 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] disabled:bg-slate-300 disabled:text-slate-600 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting Request...
                  </>
                ) : (
                  'Confirm Booking Request'
                )}
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
