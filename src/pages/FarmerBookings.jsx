import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Calendar,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldAlert,
  Star,
  Tractor,
  X,
  RefreshCw,
  Ban
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { machineryApi } from '../services/machineryApi';
import BookingStatusStepper from '../components/machinery/BookingStatusStepper';
import {
  BOOKING_STATUS_META,
  BOOKING_TIME_SLOTS,
  CATEGORY_LABELS,
  getTodayIstDate,
  addDaysToIsoDate,
  buildIstSlotIso,
  formatIstDateTime,
  formatInr,
  buildTelUrl,
  buildWhatsAppUrl,
  buildGoogleMapsUrl,
  getPrimaryMachineImage
} from '../utils/machineryConstants';

const ACTIVE_STATUSES = new Set(['pending', 'accepted', 'on_the_way', 'work_started']);

export default function FarmerBookings() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  // Modals
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlotId, setRescheduleSlotId] = useState('morning');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [busy, setBusy] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await machineryApi.getMyBookings();
      setBookings(data);
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to load bookings', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const activeBookings = bookings.filter((b) => ACTIVE_STATUSES.has(b.status));
  const historyBookings = bookings.filter((b) => !ACTIVE_STATUSES.has(b.status));
  const visibleBookings = tab === 'active' ? activeBookings : historyBookings;

  const canModify = (b) => {
    if (b.status === 'pending') return true;
    if (b.status === 'accepted') {
      const hoursLeft = (new Date(b.booking_start).getTime() - Date.now()) / 3600000;
      return hoursLeft >= 24;
    }
    return false;
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    setBusy(true);
    try {
      await machineryApi.cancelBooking(cancelTarget.booking_id, cancelReason);
      showToast('Booking cancelled.', 'info');
      setCancelTarget(null);
      setCancelReason('');
      loadBookings();
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not cancel booking', 'error');
    } finally {
      setBusy(false);
    }
  };

  const openReschedule = (b) => {
    const minDays = b.machine?.min_advance_days ?? 2;
    setRescheduleTarget(b);
    setRescheduleDate(addDaysToIsoDate(getTodayIstDate(), minDays));
    setRescheduleSlotId('morning');
    setRescheduleReason('');
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate) return;
    const slot = BOOKING_TIME_SLOTS.find((s) => s.id === rescheduleSlotId) || BOOKING_TIME_SLOTS[0];
    const { startIso, endIso } = buildIstSlotIso(
      rescheduleDate,
      slot.startTime,
      rescheduleDate,
      slot.endTime
    );
    setBusy(true);
    try {
      await machineryApi.rescheduleBooking(rescheduleTarget.booking_id, {
        booking_start: startIso,
        booking_end: endIso,
        reason: rescheduleReason.trim() || null
      });
      showToast('Booking rescheduled! Owner will re-confirm your slot.', 'success');
      setRescheduleTarget(null);
      loadBookings();
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not reschedule', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setBusy(true);
    try {
      await machineryApi.submitReview(reviewTarget.booking_id, {
        rating,
        comment: reviewComment
      });
      showToast('Thank you! Your review has been posted.', 'success');
      setReviewTarget(null);
      setRating(5);
      setReviewComment('');
      loadBookings();
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not submit review', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#1B3A2D]">My Machinery Bookings</h1>
          <p className="text-sm text-slate-600">
            Track live status, contact operators, reschedule, or rate completed jobs.
          </p>
        </div>
        <Link
          to="/machinery"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold"
        >
          <Tractor className="w-4 h-4" />
          Book Another Machine
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit">
        <button
          type="button"
          onClick={() => setTab('active')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            tab === 'active' ? 'bg-white text-[#1F6F43] shadow-sm' : 'text-slate-600'
          }`}
        >
          Active & Upcoming ({activeBookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('history')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            tab === 'history' ? 'bg-white text-[#1F6F43] shadow-sm' : 'text-slate-600'
          }`}
        >
          History ({historyBookings.length})
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-14 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-[#1F6F43]" />
          <span className="text-sm font-semibold">Loading your bookings...</span>
        </div>
      ) : visibleBookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <Calendar className="w-10 h-10 text-emerald-300 mx-auto" />
          <h3 className="text-lg font-black text-[#1B3A2D]">
            No {tab === 'active' ? 'active' : 'past'} bookings yet
          </h3>
          <Link
            to="/machinery"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1F6F43] text-white text-sm font-bold"
          >
            Browse Nearby Machinery
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((b) => {
            const meta = BOOKING_STATUS_META[b.status] || BOOKING_STATUS_META.pending;
            const img = getPrimaryMachineImage(b.machine);
            const provider = b.provider || {};
            const modifiable = canModify(b);
            const isActiveJob = ACTIVE_STATUSES.has(b.status);

            return (
              <div
                key={b.booking_id}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <div className="flex gap-3.5">
                    <div className="w-20 h-20 rounded-2xl bg-emerald-50 flex items-center justify-center overflow-hidden shrink-0">
                      {img ? (
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Tractor className="w-8 h-8 text-[#1F6F43]/40" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-black text-slate-500">
                          {b.booking_code}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${meta.bg} ${meta.text} ${meta.border}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-[#1B3A2D]">
                        {b.machine?.title || CATEGORY_LABELS[b.machine?.category] || 'Farm Machine'}
                      </h3>
                      <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          {provider.business_name}
                          {provider.approval_status === 'approved' && (
                            <BadgeCheck className="w-3.5 h-3.5 text-[#1F6F43]" />
                          )}
                        </span>
                        <span>• {b.crop_type}</span>
                        {b.acres && <span>• {b.acres} acres</span>}
                      </div>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="text-xs text-slate-500 font-semibold">Estimated Total</div>
                    <div className="text-xl font-black text-[#1F6F43]">
                      {formatInr(b.estimated_total)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {formatIstDateTime(b.booking_start)}
                    </div>
                  </div>
                </div>

                <BookingStatusStepper status={b.status} cancellationReason={b.cancellation_reason} />

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <a
                    href={buildGoogleMapsUrl(b.field_lat, b.field_lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#1F6F43] font-bold hover:underline"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    Field Pin
                  </a>
                  {b.field_address && <span>• {b.field_address}</span>}
                  {b.field_note && <span className="italic">• "{b.field_note}"</span>}
                </div>

                {/* Emergency Strip on Active Jobs */}
                {isActiveJob && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      Need urgent help or breakdown support?
                    </span>
                    <div className="flex items-center gap-3 font-bold">
                      {provider.emergency_phone && (
                        <a href={buildTelUrl(provider.emergency_phone)} className="underline">
                          Operator Alt: {provider.emergency_phone}
                        </a>
                      )}
                      <a href="tel:112" className="text-red-700 underline">
                        Emergency 112
                      </a>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={buildTelUrl(provider.contact_phone)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#1F6F43]" />
                    Call Owner
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      provider.contact_phone,
                      `Namaskaram, regarding AgriConnect booking ${b.booking_code} (${b.machine?.title || 'machinery'}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-[#1F6F43]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>

                  {modifiable && b.reschedule_count < 2 && (
                    <button
                      type="button"
                      onClick={() => openReschedule(b)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs font-bold text-blue-800"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reschedule
                    </button>
                  )}
                  {modifiable && (
                    <button
                      type="button"
                      onClick={() => {
                        setCancelTarget(b);
                        setCancelReason('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                  {b.status === 'accepted' && !modifiable && (
                    <span className="text-[11px] font-semibold text-amber-700 self-center">
                      Within 24h cutoff — call owner to modify
                    </span>
                  )}
                  {b.status === 'completed' && !b.has_review && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget(b);
                        setRating(5);
                        setReviewComment('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                    >
                      <Star className="w-3.5 h-3.5 fill-white" />
                      Rate & Review
                    </button>
                  )}
                  {b.has_review && (
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">
                      <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
                      Reviewed
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmCancel}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#1B3A2D]">Cancel {cancelTarget.booking_code}?</h3>
              <button type="button" onClick={() => setCancelTarget(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Free cancellation applies for pending requests or accepted bookings more than 24 hours before the slot.
            </p>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Optional reason (e.g., rain delay, crop not ready)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Keep Booking
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold disabled:opacity-60"
              >
                {busy ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmReschedule}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#1B3A2D]">Reschedule {rescheduleTarget.booking_code}</h3>
              <button type="button" onClick={() => setRescheduleTarget(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Owner will re-confirm accepted bookings after rescheduling. Max 2 reschedules per booking.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Date *</label>
              <input
                type="date"
                required
                min={addDaysToIsoDate(getTodayIstDate(), rescheduleTarget.machine?.min_advance_days ?? 2)}
                value={rescheduleDate}
                onChange={(e) => setRescheduleDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Time Slot</label>
              <select
                value={rescheduleSlotId}
                onChange={(e) => setRescheduleSlotId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              >
                {BOOKING_TIME_SLOTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={rescheduleReason}
              onChange={(e) => setRescheduleReason(e.target.value)}
              placeholder="Reason (optional)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-[#1F6F43] text-white text-sm font-bold disabled:opacity-60"
              >
                {busy ? 'Updating...' : 'Save New Slot'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#1B3A2D]">Rate Your Experience</h3>
              <button type="button" onClick={() => setReviewTarget(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1"
                  aria-label={`${star} stars`}
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share feedback on timeliness, machine condition, and operator behavior..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-[#1F6F43] text-white text-sm font-bold disabled:opacity-60"
              >
                {busy ? 'Posting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
