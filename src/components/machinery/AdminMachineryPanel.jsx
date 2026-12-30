import React, { useState, useEffect, useCallback } from 'react';
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  ExternalLink,
  Flag,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Star,
  Tractor,
  X,
  XCircle
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { machineryApi } from '../../services/machineryApi';
import {
  BOOKING_STATUS_META,
  CATEGORY_LABELS,
  PROVIDER_STATUS_META,
  formatInr,
  formatIstDateTime,
  getMachineRateSummary
} from '../../utils/machineryConstants';

export default function AdminMachineryPanel() {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState('providers');
  const [loading, setLoading] = useState(false);

  const [providers, setProviders] = useState([]);
  const [machines, setMachines] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [providerFilter, setProviderFilter] = useState('');
  const [bookingFilter, setBookingFilter] = useState('');

  // Action modals
  const [verifyModal, setVerifyModal] = useState(null); // { provider, status }
  const [verifyReason, setVerifyReason] = useState('');
  const [overrideModal, setOverrideModal] = useState(null); // booking
  const [overrideStatus, setOverrideStatus] = useState('cancelled');
  const [overrideNote, setOverrideNote] = useState('');
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pList, mList, bList, rList] = await Promise.all([
        machineryApi.adminGetProviders(providerFilter),
        machineryApi.adminGetMachines(),
        machineryApi.adminGetBookings(bookingFilter),
        machineryApi.adminGetReviews()
      ]);
      setProviders(pList);
      setMachines(mList);
      setBookings(bList);
      setReviews(rList);
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to load machinery admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [providerFilter, bookingFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerifyProvider = async (providerId, status, reason = '') => {
    setBusy(true);
    try {
      await machineryApi.adminVerifyProvider(providerId, {
        approval_status: status,
        rejection_reason: reason
      });
      showToast(`Owner marked ${status}.`, 'success');
      setVerifyModal(null);
      setVerifyReason('');
      await loadData();
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Update failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleMachineApproval = async (m) => {
    try {
      await machineryApi.adminSetMachineApproval(m.machine_id, !m.is_approved);
      setMachines((prev) =>
        prev.map((x) => (x.machine_id === m.machine_id ? { ...x, is_approved: !m.is_approved } : x))
      );
      showToast(m.is_approved ? 'Machine hidden from search.' : 'Machine approved.', 'info');
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Update failed', 'error');
    }
  };

  const handleOverrideBooking = async (e) => {
    e.preventDefault();
    if (!overrideModal || overrideNote.trim().length < 3) {
      showToast('Provide a note (min 3 characters) for override.', 'error');
      return;
    }
    setBusy(true);
    try {
      await machineryApi.adminOverrideBooking(overrideModal.booking_id, {
        status: overrideStatus,
        note: overrideNote
      });
      showToast('Booking overridden by admin.', 'success');
      setOverrideModal(null);
      setOverrideNote('');
      await loadData();
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Override failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleReviewFlag = async (r) => {
    try {
      await machineryApi.adminFlagReview(r.review_id, !r.is_flagged);
      setReviews((prev) =>
        prev.map((x) => (x.review_id === r.review_id ? { ...x, is_flagged: !r.is_flagged } : x))
      );
      showToast(r.is_flagged ? 'Review unflagged.' : 'Review flagged and hidden.', 'info');
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not update review', 'error');
    }
  };

  const pendingOwnersCount = providers.filter((p) => p.approval_status === 'pending').length;

  return (
    <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-[#1B3A2D] flex items-center gap-2">
            <Tractor className="w-5 h-5 text-[#1F6F43]" />
            Agricultural Machinery Management
          </h3>
          <p className="text-xs text-slate-500">
            Verify machine owners, moderate listings, resolve booking disputes, and review feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit">
        {[
          { key: 'providers', label: `Owners (${providers.length}${pendingOwnersCount ? ` • ${pendingOwnersCount} pending` : ''})` },
          { key: 'machines', label: `Machines (${machines.length})` },
          { key: 'bookings', label: `Bookings (${bookings.length})` },
          { key: 'reviews', label: `Reviews (${reviews.length})` }
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setSubTab(t.key)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              subTab === t.key ? 'bg-white text-[#1F6F43] shadow-sm' : 'text-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && providers.length === 0 ? (
        <div className="py-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#1F6F43]" />
        </div>
      ) : (
        <>
          {/* OWNERS */}
          {subTab === 'providers' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <select
                  value={providerFilter}
                  onChange={(e) => setProviderFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
              {providers.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No machine owners found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left min-w-[680px]">
                    <thead className="border-b border-slate-200 text-slate-500 uppercase">
                      <tr>
                        <th className="py-2 pr-3">Business & Owner</th>
                        <th className="py-2 px-3">District / Radius</th>
                        <th className="py-2 px-3">ID Proof</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 pl-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {providers.map((p) => {
                        const meta = PROVIDER_STATUS_META[p.approval_status] || PROVIDER_STATUS_META.pending;
                        return (
                          <tr key={p.provider_id}>
                            <td className="py-3 pr-3">
                              <div className="font-bold text-slate-900">{p.business_name}</div>
                              <div className="text-slate-500">{p.owner?.name} • {p.contact_phone}</div>
                            </td>
                            <td className="py-3 px-3 text-slate-700">
                              {p.district} ({p.pincode}) • {p.service_radius_km} km
                            </td>
                            <td className="py-3 px-3">
                              <div>{p.id_proof_type || '—'}</div>
                              <div className="text-slate-500">{p.id_proof_number || ''}</div>
                              {p.id_proof_signed_url && (
                                <a
                                  href={p.id_proof_signed_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-bold text-[#1F6F43] hover:underline mt-0.5"
                                >
                                  View Doc <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 rounded-full border font-bold ${meta.bg} ${meta.text} ${meta.border}`}>
                                {meta.label}
                              </span>
                            </td>
                            <td className="py-3 pl-3 text-right space-x-1.5 whitespace-nowrap">
                              {p.approval_status !== 'approved' && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleVerifyProvider(p.provider_id, 'approved')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1F6F43] text-white font-bold"
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Approve
                                </button>
                              )}
                              {p.approval_status !== 'rejected' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVerifyModal({ provider: p, status: 'rejected' });
                                    setVerifyReason('');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 font-bold"
                                >
                                  <XCircle className="w-3 h-3" /> Reject
                                </button>
                              )}
                              {p.approval_status === 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVerifyModal({ provider: p, status: 'suspended' });
                                    setVerifyReason('');
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-300 text-slate-700 font-bold"
                                >
                                  <Ban className="w-3 h-3" /> Suspend
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* MACHINES */}
          {subTab === 'machines' && (
            <div className="overflow-x-auto">
              {machines.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No machines registered yet.</p>
              ) : (
                <table className="w-full text-xs text-left min-w-[640px]">
                  <thead className="border-b border-slate-200 text-slate-500 uppercase">
                    <tr>
                      <th className="py-2 pr-3">Machine</th>
                      <th className="py-2 px-3">Owner</th>
                      <th className="py-2 px-3">Rates</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 pl-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {machines.map((m) => (
                      <tr key={m.machine_id}>
                        <td className="py-3 pr-3">
                          <div className="font-bold text-slate-900">{m.title}</div>
                          <div className="text-slate-500">{CATEGORY_LABELS[m.category] || m.category}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-700">
                          <span className="inline-flex items-center gap-1">
                            {m.provider?.business_name}
                            {m.provider?.approval_status === 'approved' && (
                              <BadgeCheck className="w-3.5 h-3.5 text-[#1F6F43]" />
                            )}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#1F6F43]">
                          {getMachineRateSummary(m).join(' • ')}
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold ${m.is_approved ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>
                            {m.is_approved ? 'Approved' : 'Disabled'}
                          </span>
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleMachineApproval(m)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 font-bold text-slate-700 hover:bg-slate-50"
                          >
                            {m.is_approved ? 'Disable' : 'Approve'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* BOOKINGS */}
          {subTab === 'bookings' && (
            <div className="space-y-3">
              <select
                value={bookingFilter}
                onChange={(e) => setBookingFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="on_the_way">On the Way</option>
                <option value="work_started">Work Started</option>
                <option value="completed">Completed</option>
                <option value="rejected">Rejected</option>
                <option value="cancelled">Cancelled</option>
              </select>

              {bookings.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No bookings found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left min-w-[700px]">
                    <thead className="border-b border-slate-200 text-slate-500 uppercase">
                      <tr>
                        <th className="py-2 pr-3">Code & Machine</th>
                        <th className="py-2 px-3">Farmer / Owner</th>
                        <th className="py-2 px-3">Slot</th>
                        <th className="py-2 px-3">Total</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 pl-3 text-right">Override</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bookings.map((b) => {
                        const meta = BOOKING_STATUS_META[b.status] || BOOKING_STATUS_META.pending;
                        return (
                          <tr key={b.booking_id}>
                            <td className="py-3 pr-3">
                              <div className="font-bold text-slate-900">{b.booking_code}</div>
                              <div className="text-slate-500">{b.machine?.title}</div>
                            </td>
                            <td className="py-3 px-3 text-slate-700">
                              <div>F: {b.farmer?.name || b.farmer_phone}</div>
                              <div className="text-slate-500">O: {b.provider?.business_name}</div>
                            </td>
                            <td className="py-3 px-3 text-slate-600">{formatIstDateTime(b.booking_start)}</td>
                            <td className="py-3 px-3 font-bold text-[#1F6F43]">{formatInr(b.estimated_total)}</td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 rounded-full border font-bold ${meta.bg} ${meta.text} ${meta.border}`}>
                                {meta.label}
                              </span>
                            </td>
                            <td className="py-3 pl-3 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setOverrideModal(b);
                                  setOverrideStatus('cancelled');
                                  setOverrideNote('');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 font-bold"
                              >
                                <ShieldCheck className="w-3 h-3" /> Override
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* REVIEWS */}
          {subTab === 'reviews' && (
            <div className="space-y-2.5">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No reviews submitted yet.</p>
              ) : (
                reviews.map((r) => (
                  <div
                    key={r.review_id}
                    className={`flex flex-wrap items-start justify-between gap-3 rounded-2xl border p-3.5 text-xs ${
                      r.is_flagged ? 'bg-red-50/60 border-red-200' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-slate-800">{r.farmer?.name || 'Farmer'}</strong>
                        <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {r.rating}/5
                        </span>
                        <span className="text-slate-500">→ {r.machine?.title} ({r.provider?.business_name})</span>
                      </div>
                      {r.comment && <p className="text-slate-600">{r.comment}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleReviewFlag(r)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold ${
                        r.is_flagged
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      <Flag className="w-3 h-3" />
                      {r.is_flagged ? 'Unflag' : 'Flag / Hide'}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* VERIFY REASON MODAL */}
      {verifyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyProvider(verifyModal.provider.provider_id, verifyModal.status, verifyReason);
            }}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-black text-[#1B3A2D] capitalize">
                {verifyModal.status} {verifyModal.provider.business_name}
              </h4>
              <button type="button" onClick={() => setVerifyModal(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <textarea
              rows={3}
              value={verifyReason}
              onChange={(e) => setVerifyReason(e.target.value)}
              placeholder="Reason shown to owner (e.g., unclear RC document)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setVerifyModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold disabled:opacity-60"
              >
                Confirm
              </button>
            </div>
          </form>
        </div>
      )}

      {/* OVERRIDE BOOKING MODAL */}
      {overrideModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleOverrideBooking}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-black text-[#1B3A2D]">
                Override {overrideModal.booking_code}
              </h4>
              <button type="button" onClick={() => setOverrideModal(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <select
              value={overrideStatus}
              onChange={(e) => setOverrideStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold"
            >
              <option value="cancelled">Cancelled</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
            </select>
            <textarea
              rows={3}
              required
              minLength={3}
              value={overrideNote}
              onChange={(e) => setOverrideNote(e.target.value)}
              placeholder="Admin audit note (min 3 characters)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOverrideModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold disabled:opacity-60"
              >
                Apply Override
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
