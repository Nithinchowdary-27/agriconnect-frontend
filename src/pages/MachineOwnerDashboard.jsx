import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  BadgeCheck,
  Ban,
  Calendar,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileUp,
  ImagePlus,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  ShieldAlert,
  ToggleLeft,
  ToggleRight,
  Tractor,
  Trash2,
  Truck,
  Wrench,
  X,
  XCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { machineryApi } from '../services/machineryApi';
import LocationPicker from '../components/machinery/LocationPicker';
import BookingStatusStepper from '../components/machinery/BookingStatusStepper';
import {
  BOOKING_STATUS_META,
  CATEGORY_LABELS,
  COMMON_CROPS,
  MACHINERY_CATEGORIES,
  PROVIDER_STATUS_META,
  SOIL_BADGE_LABELS,
  SOIL_TYPES,
  buildGoogleMapsUrl,
  buildIstSlotIso,
  buildTelUrl,
  buildWhatsAppUrl,
  formatInr,
  formatIstDateTime,
  getMachineRateSummary,
  getPrimaryMachineImage,
  getTodayIstDate
} from '../utils/machineryConstants';

const ACTIVE_STATUSES = new Set(['pending', 'accepted', 'on_the_way', 'work_started']);

const EMPTY_MACHINE_FORM = {
  category: 'paddy_harvester',
  title: '',
  brand: '',
  model_name: '',
  year_of_manufacture: '',
  soil_type: 'both',
  suitable_crops: ['Paddy'],
  price_per_acre: '',
  price_per_hour: '',
  price_per_day: '',
  min_acres: '1',
  transport_charge: '0',
  min_advance_days: '2',
  is_active: true,
  horsepower: '',
  cutting_width: '',
  fuel_type: '',
  operator_included: 'Yes'
};

export default function MachineOwnerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('bookings');
  const [bookingFilter, setBookingFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [machines, setMachines] = useState([]);
  const [bookings, setBookings] = useState([]);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    business_name: '',
    address: '',
    district: '',
    pincode: '',
    latitude: '',
    longitude: '',
    service_radius_km: '30',
    service_areas_text: '',
    contact_phone: user?.phone || '',
    emergency_phone: '',
    id_proof_type: 'Aadhaar / RC Book',
    id_proof_number: ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const docInputRef = useRef(null);

  // Machine modal state
  const [showMachineModal, setShowMachineModal] = useState(false);
  const [editingMachineId, setEditingMachineId] = useState(null);
  const [machineForm, setMachineForm] = useState(EMPTY_MACHINE_FORM);
  const [savingMachine, setSavingMachine] = useState(false);
  const [uploadingPhotoId, setUploadingPhotoId] = useState(null);

  // Blocked dates state
  const [selectedBlockMachineId, setSelectedBlockMachineId] = useState('');
  const [blockedDates, setBlockedDates] = useState([]);
  const [loadingBlocked, setLoadingBlocked] = useState(false);
  const [blockForm, setBlockForm] = useState({
    startDate: getTodayIstDate(),
    startTime: '06:00',
    endDate: getTodayIstDate(),
    endTime: '18:00',
    reason: ''
  });
  const [addingBlock, setAddingBlock] = useState(false);

  // Status note modal (reject / cancel)
  const [statusModal, setStatusModal] = useState(null); // { booking, targetStatus }
  const [statusNote, setStatusNote] = useState('');
  const [updatingBookingId, setUpdatingBookingId] = useState(null);

  const hydrateProfileForm = useCallback(
    (p) => {
      if (!p) {
        setProfileForm((prev) => ({ ...prev, contact_phone: user?.phone || prev.contact_phone }));
        return;
      }
      setProfileForm({
        business_name: p.business_name || '',
        address: p.address || '',
        district: p.district || '',
        pincode: p.pincode || '',
        latitude: p.latitude ?? '',
        longitude: p.longitude ?? '',
        service_radius_km: String(p.service_radius_km ?? 30),
        service_areas_text: Array.isArray(p.service_areas) ? p.service_areas.join(', ') : '',
        contact_phone: p.contact_phone || user?.phone || '',
        emergency_phone: p.emergency_phone || '',
        id_proof_type: p.id_proof_type || 'Aadhaar / RC Book',
        id_proof_number: p.id_proof_number || ''
      });
    },
    [user?.phone]
  );

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const p = await machineryApi.getOwnerProfile();
      setProfile(p);
      hydrateProfileForm(p);

      if (!p) {
        setMachines([]);
        setBookings([]);
        setActiveTab('profile');
        return;
      }

      const [mList, bList] = await Promise.all([
        machineryApi.getOwnerMachines(),
        machineryApi.getOwnerBookings()
      ]);
      setMachines(mList);
      setBookings(bList);
      setSelectedBlockMachineId((curr) =>
        curr && mList.some((m) => m.machine_id === curr)
          ? curr
          : mList[0]?.machine_id || ''
      );
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to load workspace', 'error');
    } finally {
      setLoading(false);
    }
  }, [hydrateProfileForm, showToast]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const loadBlockedDates = useCallback(
    async (machineId) => {
      if (!machineId) {
        setBlockedDates([]);
        return;
      }
      setLoadingBlocked(true);
      try {
        const list = await machineryApi.getBlockedDates(machineId);
        setBlockedDates(list);
      } catch (err) {
        showToast(err?.response?.data?.message || err?.message || 'Could not load blocked dates', 'error');
      } finally {
        setLoadingBlocked(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (activeTab === 'blocked' && selectedBlockMachineId) {
      loadBlockedDates(selectedBlockMachineId);
    }
  }, [activeTab, selectedBlockMachineId, loadBlockedDates]);

  // Save / Create Owner Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const cleanPin = String(profileForm.pincode || '').replace(/\D/g, '').slice(0, 6);
    const latNum = Number(profileForm.latitude);
    const lngNum = Number(profileForm.longitude);
    const radiusNum = Number(profileForm.service_radius_km);

    if (!profileForm.business_name.trim() || profileForm.business_name.trim().length < 2) {
      showToast('Enter a valid business / operator name.', 'error');
      return;
    }
    if (!profileForm.address.trim() || profileForm.address.trim().length < 5) {
      showToast('Enter full village / parking address.', 'error');
      return;
    }
    if (!profileForm.district) {
      showToast('Select your base district.', 'error');
      return;
    }
    if (!/^[0-9]{6}$/.test(cleanPin)) {
      showToast('Enter a valid 6-digit pincode.', 'error');
      return;
    }
    if (
      profileForm.latitude === '' ||
      profileForm.longitude === '' ||
      !Number.isFinite(latNum) ||
      !Number.isFinite(lngNum)
    ) {
      showToast('Set your base GPS location or paste Google Maps link.', 'error');
      return;
    }

    const serviceAreas = String(profileForm.service_areas_text || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);

    const payload = {
      business_name: profileForm.business_name.trim(),
      address: profileForm.address.trim(),
      district: profileForm.district.trim(),
      state: 'Telangana',
      pincode: cleanPin,
      latitude: latNum,
      longitude: lngNum,
      service_radius_km: Number.isFinite(radiusNum)
        ? Math.min(200, Math.max(5, Math.round(radiusNum)))
        : 30,
      service_areas: serviceAreas.length > 0 ? serviceAreas : [profileForm.district.trim()],
      contact_phone: profileForm.contact_phone,
      emergency_phone: profileForm.emergency_phone.trim() || null,
      id_proof_type: profileForm.id_proof_type.trim().length >= 2 ? profileForm.id_proof_type.trim() : null,
      id_proof_number:
        profileForm.id_proof_number.trim().length >= 3 ? profileForm.id_proof_number.trim() : null
    };

    setSavingProfile(true);
    try {
      const saved = profile
        ? await machineryApi.updateOwnerProfile(payload)
        : await machineryApi.createOwnerProfile(payload);
      setProfile(saved);
      hydrateProfileForm(saved);
      showToast(
        profile
          ? 'Profile updated successfully.'
          : 'Profile created and submitted for admin verification!',
        'success'
      );
      if (!profile) {
        setActiveTab('machines');
        await loadWorkspace();
      }
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to save profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadVerificationDoc = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !profile) return;
    setUploadingDoc(true);
    try {
      const storagePath = await machineryApi.uploadVerificationDoc(file);
      const updated = await machineryApi.updateOwnerProfile({
        id_proof_doc_path: storagePath,
        id_proof_type:
          profileForm.id_proof_type.trim().length >= 2 ? profileForm.id_proof_type.trim() : null,
        id_proof_number:
          profileForm.id_proof_number.trim().length >= 3 ? profileForm.id_proof_number.trim() : null
      });
      setProfile(updated);
      showToast('Verification document uploaded! Admin will review it shortly.', 'success');
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Document upload failed', 'error');
    } finally {
      setUploadingDoc(false);
    }
  };

  // Machine CRUD
  const openAddMachine = () => {
    setEditingMachineId(null);
    setMachineForm(EMPTY_MACHINE_FORM);
    setShowMachineModal(true);
  };

  const openEditMachine = (m) => {
    setEditingMachineId(m.machine_id);
    const specs = m.specs || {};
    setMachineForm({
      category: m.category || 'paddy_harvester',
      title: m.title || '',
      brand: m.brand || '',
      model_name: m.model_name || '',
      year_of_manufacture: m.year_of_manufacture ? String(m.year_of_manufacture) : '',
      soil_type: m.soil_type || 'both',
      suitable_crops: Array.isArray(m.suitable_crops) ? m.suitable_crops : [],
      price_per_acre: m.price_per_acre != null ? String(m.price_per_acre) : '',
      price_per_hour: m.price_per_hour != null ? String(m.price_per_hour) : '',
      price_per_day: m.price_per_day != null ? String(m.price_per_day) : '',
      min_acres: m.min_acres != null ? String(m.min_acres) : '1',
      transport_charge: m.transport_charge != null ? String(m.transport_charge) : '0',
      min_advance_days: m.min_advance_days != null ? String(m.min_advance_days) : '2',
      is_active: Boolean(m.is_active),
      horsepower: specs.horsepower ? String(specs.horsepower) : '',
      cutting_width: specs.cutting_width ? String(specs.cutting_width) : '',
      fuel_type: specs.fuel_type ? String(specs.fuel_type) : '',
      operator_included: specs.operator_included ? String(specs.operator_included) : 'Yes'
    });
    setShowMachineModal(true);
  };

  const toggleCropSelection = (crop) => {
    setMachineForm((prev) => {
      const exists = prev.suitable_crops.includes(crop);
      return {
        ...prev,
        suitable_crops: exists
          ? prev.suitable_crops.filter((c) => c !== crop)
          : [...prev.suitable_crops, crop]
      };
    });
  };

  const handleSaveMachine = async (e) => {
    e.preventDefault();
    if (!machineForm.title.trim() || machineForm.title.trim().length < 3) {
      showToast('Enter a clear machine title (min 3 characters).', 'error');
      return;
    }

    const perAcre = Number(machineForm.price_per_acre) > 0 ? Number(machineForm.price_per_acre) : null;
    const perHour = Number(machineForm.price_per_hour) > 0 ? Number(machineForm.price_per_hour) : null;
    const perDay = Number(machineForm.price_per_day) > 0 ? Number(machineForm.price_per_day) : null;
    if (perAcre === null && perHour === null && perDay === null) {
      showToast('Set at least one rental rate (per acre, per hour, or per day).', 'error');
      return;
    }

    const specs = {};
    if (machineForm.horsepower.trim()) specs.horsepower = machineForm.horsepower.trim();
    if (machineForm.cutting_width.trim()) specs.cutting_width = machineForm.cutting_width.trim();
    if (machineForm.fuel_type.trim()) specs.fuel_type = machineForm.fuel_type.trim();
    if (machineForm.operator_included) specs.operator_included = machineForm.operator_included;

    const payload = {
      category: machineForm.category,
      title: machineForm.title.trim(),
      brand: machineForm.brand.trim() || null,
      model_name: machineForm.model_name.trim() || null,
      year_of_manufacture: machineForm.year_of_manufacture
        ? Number(machineForm.year_of_manufacture)
        : null,
      soil_type: machineForm.soil_type,
      suitable_crops: machineForm.suitable_crops,
      specs,
      price_per_acre: perAcre,
      price_per_hour: perHour,
      price_per_day: perDay,
      min_acres: Math.max(0, Number(machineForm.min_acres || 0)),
      transport_charge: Math.max(0, Number(machineForm.transport_charge || 0)),
      min_advance_days: Math.min(30, Math.max(0, Math.round(Number(machineForm.min_advance_days || 0)))),
      is_active: Boolean(machineForm.is_active)
    };

    setSavingMachine(true);
    try {
      if (editingMachineId) {
        await machineryApi.updateOwnerMachine(editingMachineId, payload);
        showToast('Machine updated.', 'success');
      } else {
        await machineryApi.createOwnerMachine(payload);
        showToast('Machine added! You can now upload photos.', 'success');
      }
      setShowMachineModal(false);
      await loadWorkspace();
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to save machine', 'error');
    } finally {
      setSavingMachine(false);
    }
  };

  const handleToggleMachineActive = async (m) => {
    try {
      await machineryApi.updateOwnerMachine(m.machine_id, { is_active: !m.is_active });
      setMachines((prev) =>
        prev.map((x) => (x.machine_id === m.machine_id ? { ...x, is_active: !m.is_active } : x))
      );
      showToast(m.is_active ? 'Machine paused from search.' : 'Machine activated.', 'info');
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not update status', 'error');
    }
  };

  const handleDeleteMachine = async (m) => {
    if (!window.confirm(`Delete "${m.title}"? Machines with booking history should be paused instead.`)) {
      return;
    }
    try {
      await machineryApi.deleteOwnerMachine(m.machine_id);
      showToast('Machine deleted.', 'info');
      await loadWorkspace();
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not delete machine', 'error');
    }
  };

  const handleUploadPhoto = async (machine, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhotoId(machine.machine_id);
    try {
      const isPrimary = !(machine.images && machine.images.length > 0);
      await machineryApi.uploadMachinePhoto(machine.machine_id, file, isPrimary);
      showToast('Photo uploaded!', 'success');
      const mList = await machineryApi.getOwnerMachines();
      setMachines(mList);
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Photo upload failed', 'error');
    } finally {
      setUploadingPhotoId(null);
    }
  };

  const handleDeletePhoto = async (machineId, imageId) => {
    try {
      await machineryApi.deleteMachinePhoto(machineId, imageId);
      setMachines((prev) =>
        prev.map((m) =>
          m.machine_id === machineId
            ? { ...m, images: (m.images || []).filter((img) => img.image_id !== imageId) }
            : m
        )
      );
      showToast('Photo removed.', 'info');
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not delete photo', 'error');
    }
  };

  // Blocked dates
  const handleAddBlockedDate = async (e) => {
    e.preventDefault();
    if (!selectedBlockMachineId) return;
    const { startIso, endIso } = buildIstSlotIso(
      blockForm.startDate,
      blockForm.startTime,
      blockForm.endDate,
      blockForm.endTime
    );
    if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
      showToast('End date/time must be after start date/time.', 'error');
      return;
    }
    setAddingBlock(true);
    try {
      await machineryApi.addBlockedDate(selectedBlockMachineId, {
        blocked_start: startIso,
        blocked_end: endIso,
        reason: blockForm.reason.trim() || null
      });
      showToast('Unavailable window added.', 'success');
      setBlockForm((prev) => ({ ...prev, reason: '' }));
      await loadBlockedDates(selectedBlockMachineId);
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not add blocked dates', 'error');
    } finally {
      setAddingBlock(false);
    }
  };

  const handleDeleteBlock = async (blockId) => {
    try {
      await machineryApi.deleteBlockedDate(selectedBlockMachineId, blockId);
      setBlockedDates((prev) => prev.filter((b) => b.block_id !== blockId));
      showToast('Blocked date removed.', 'info');
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Could not remove block', 'error');
    }
  };

  // Bookings actions
  const applyBookingStatus = async (bookingId, status, note = '') => {
    setUpdatingBookingId(bookingId);
    try {
      await machineryApi.updateOwnerBookingStatus(bookingId, { status, note });
      showToast(`Booking updated to ${BOOKING_STATUS_META[status]?.label || status}.`, 'success');
      setStatusModal(null);
      setStatusNote('');
      const bList = await machineryApi.getOwnerBookings();
      setBookings(bList);
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'Status update failed', 'error');
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const activeBookings = bookings.filter((b) =>
    ['accepted', 'on_the_way', 'work_started'].includes(b.status)
  );
  const historyBookings = bookings.filter((b) => !ACTIVE_STATUSES.has(b.status));
  const displayedBookings =
    bookingFilter === 'pending'
      ? pendingBookings
      : bookingFilter === 'active'
      ? activeBookings
      : historyBookings;

  const providerMeta = profile
    ? PROVIDER_STATUS_META[profile.approval_status] || PROVIDER_STATUS_META.pending
    : null;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#1F6F43]" />
        <span className="text-sm font-semibold">Loading machine owner dashboard...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1B3A2D] via-[#1F6F43] to-[#2d8b58] rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
              <Tractor className="w-3.5 h-3.5" />
              Machine Owner / CHC Portal
            </span>
            {providerMeta && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#1B3A2D] text-xs font-black">
                {profile.approval_status === 'approved' && <BadgeCheck className="w-3.5 h-3.5 text-[#1F6F43]" />}
                {providerMeta.label}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            {profile?.business_name || user?.name || 'Machinery Dashboard'}
          </h1>
          <p className="text-emerald-100/85 text-sm mt-1">
            Manage machines, photos, rental rates, unavailable dates, and farmer booking requests.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 shrink-0 text-center">
          <div className="bg-white/15 rounded-2xl px-3.5 py-2.5">
            <div className="text-xl font-black">{pendingBookings.length}</div>
            <div className="text-[11px] text-emerald-100">Pending</div>
          </div>
          <div className="bg-white/15 rounded-2xl px-3.5 py-2.5">
            <div className="text-xl font-black">{activeBookings.length}</div>
            <div className="text-[11px] text-emerald-100">Active</div>
          </div>
          <div className="bg-white/15 rounded-2xl px-3.5 py-2.5">
            <div className="text-xl font-black">{machines.length}</div>
            <div className="text-[11px] text-emerald-100">Machines</div>
          </div>
        </div>
      </div>

      {/* Verification Banner */}
      {(!profile || profile.approval_status !== 'approved') && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            {!profile ? (
              <>
                <div className="font-black">Complete your Machine Owner profile first</div>
                <p className="text-xs mt-0.5">
                  Save your base address, district, GPS location, and service radius below before adding machines.
                </p>
              </>
            ) : (
              <>
                <div className="font-black">
                  Verification status: {providerMeta?.label}
                </div>
                <p className="text-xs mt-0.5">
                  You can add machines and photos now, but your listings appear to farmers only after an Admin verifies your profile.
                  {profile.rejection_reason && (
                    <> Reason: <strong>{profile.rejection_reason}</strong></>
                  )}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit">
        {[
          { key: 'bookings', label: `Bookings (${pendingBookings.length} new)`, disabled: !profile },
          { key: 'machines', label: `My Machines (${machines.length})`, disabled: !profile },
          { key: 'blocked', label: 'Blocked Dates', disabled: !profile || machines.length === 0 },
          { key: 'profile', label: 'Profile & Verification', disabled: false }
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            disabled={t.disabled}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-45 ${
              activeTab === t.key ? 'bg-white text-[#1F6F43] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BOOKINGS */}
      {activeTab === 'bookings' && profile && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'pending', label: `Pending Requests (${pendingBookings.length})` },
              { id: 'active', label: `Upcoming / In Progress (${activeBookings.length})` },
              { id: 'history', label: `History (${historyBookings.length})` }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBookingFilter(f.id)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold ${
                  bookingFilter === f.id
                    ? 'bg-[#1F6F43] text-white border-[#1F6F43]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {displayedBookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
              No {bookingFilter} bookings right now.
            </div>
          ) : (
            <div className="space-y-4">
              {displayedBookings.map((b) => {
                const meta = BOOKING_STATUS_META[b.status] || BOOKING_STATUS_META.pending;
                const farmerPhone = b.farmer_phone || b.farmer?.phone || '';
                const isBusy = updatingBookingId === b.booking_id;
                return (
                  <div
                    key={b.booking_id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-black text-slate-500">{b.booking_code}</span>
                          <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${meta.bg} ${meta.text} ${meta.border}`}>
                            {meta.label}
                          </span>
                        </div>
                        <h3 className="text-base font-black text-[#1B3A2D]">
                          {b.machine?.title || CATEGORY_LABELS[b.machine?.category] || 'Machine'}
                        </h3>
                        <p className="text-xs text-slate-600">
                          Farmer: <strong className="text-slate-800">{b.farmer?.name || 'Farmer'}</strong> •{' '}
                          {b.crop_type}
                          {b.acres ? ` • ${b.acres} acres` : ''}
                        </p>
                        <p className="text-xs text-slate-600">
                          Slot: <strong>{formatIstDateTime(b.booking_start)}</strong> — {formatIstDateTime(b.booking_end)}
                        </p>
                      </div>
                      <div className="sm:text-right shrink-0">
                        <div className="text-[11px] font-semibold text-slate-500">Estimated Payout</div>
                        <div className="text-xl font-black text-[#1F6F43]">{formatInr(b.estimated_total)}</div>
                        <div className="text-[11px] text-slate-500">
                          ({formatInr(b.unit_rate_snapshot)} × {b.billable_units} + {formatInr(b.transport_charge_snapshot)})
                        </div>
                      </div>
                    </div>

                    <BookingStatusStepper status={b.status} cancellationReason={b.cancellation_reason} />

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2">
                      <a
                        href={buildGoogleMapsUrl(b.field_lat, b.field_lng)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#1F6F43] hover:underline"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        Open Field Pin
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      {b.field_address && <span>• {b.field_address}</span>}
                      {b.field_note && <span className="italic">• "{b.field_note}"</span>}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {farmerPhone && (
                        <>
                          <a
                            href={buildTelUrl(farmerPhone)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#1F6F43]" />
                            Call Farmer
                          </a>
                          <a
                            href={buildWhatsAppUrl(
                              farmerPhone,
                              `Namaskaram, regarding your AgriConnect booking ${b.booking_code} for "${b.machine?.title || 'machinery'}".`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-[#1F6F43]"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            WhatsApp
                          </a>
                        </>
                      )}

                      {b.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => applyBookingStatus(b.booking_id, 'accepted')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-xs font-bold disabled:opacity-60"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Accept Booking
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setStatusModal({ booking: b, targetStatus: 'rejected' });
                              setStatusNote('');
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      )}

                      {b.status === 'accepted' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => applyBookingStatus(b.booking_id, 'on_the_way')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            Mark On the Way
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setStatusModal({ booking: b, targetStatus: 'cancelled' });
                              setStatusNote('');
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        </>
                      )}

                      {b.status === 'on_the_way' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => applyBookingStatus(b.booking_id, 'work_started')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                          >
                            <Wrench className="w-3.5 h-3.5" />
                            Start Work
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setStatusModal({ booking: b, targetStatus: 'cancelled' });
                              setStatusNote('');
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        </>
                      )}

                      {b.status === 'work_started' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => applyBookingStatus(b.booking_id, 'completed')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY MACHINES */}
      {activeTab === 'machines' && profile && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-black text-[#1B3A2D]">Your Agricultural Machinery</h2>
            <button
              type="button"
              onClick={openAddMachine}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              Add Machine
            </button>
          </div>

          {machines.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
              <Tractor className="w-12 h-12 text-emerald-300 mx-auto" />
              <h3 className="text-base font-black text-[#1B3A2D]">No machines listed yet</h3>
              <p className="text-xs text-slate-500">Add your harvesters, tractors, or rotavators with transparent pricing and photos.</p>
              <button
                type="button"
                onClick={openAddMachine}
                className="px-5 py-2.5 rounded-xl bg-[#1F6F43] text-white text-sm font-bold"
              >
                Add First Machine
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {machines.map((m) => {
                const imgs = m.images || [];
                const primaryImg = getPrimaryMachineImage(m);
                return (
                  <div
                    key={m.machine_id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className="h-44 bg-emerald-50 relative flex items-center justify-center">
                      {primaryImg ? (
                        <img src={primaryImg} alt={m.title} className="w-full h-full object-cover" />
                      ) : (
                        <Tractor className="w-14 h-14 text-[#1F6F43]/35" />
                      )}
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="px-2.5 py-1 rounded-full bg-white/95 text-[#1B3A2D] text-[11px] font-bold">
                          {CATEGORY_LABELS[m.category] || m.category}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            m.is_active && m.is_approved
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-700 text-white'
                          }`}
                        >
                          {!m.is_approved ? 'Admin Paused' : m.is_active ? 'Active' : 'Paused'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div>
                        <h3 className="text-base font-black text-[#1B3A2D]">{m.title}</h3>
                        <p className="text-xs text-slate-500">
                          {SOIL_BADGE_LABELS[m.soil_type]} • Min {m.min_acres} acres • Book {m.min_advance_days}d ahead
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm font-black text-[#1F6F43]">
                        {getMachineRateSummary(m).map((r) => (
                          <span key={r}>{r}</span>
                        ))}
                      </div>

                      {/* Photos strip & uploader */}
                      <div className="space-y-2 border-t border-slate-100 pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-500 uppercase">
                            Photos ({imgs.length}/5)
                          </span>
                          {imgs.length < 5 && (
                            <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#1F6F43] text-[11px] font-bold cursor-pointer">
                              {uploadingPhotoId === m.machine_id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <ImagePlus className="w-3 h-3" />
                              )}
                              Upload Photo
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                disabled={uploadingPhotoId === m.machine_id}
                                onChange={(e) => handleUploadPhoto(m, e)}
                              />
                            </label>
                          )}
                        </div>
                        {imgs.length > 0 && (
                          <div className="flex gap-2 overflow-x-auto pb-1">
                            {imgs.map((img) => (
                              <div key={img.image_id} className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                                <img src={img.public_url} alt="" className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => handleDeletePhoto(m.machine_id, img.image_id)}
                                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center"
                                  title="Delete photo"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-auto flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => openEditMachine(m)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleMachineActive(m)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-bold text-[#1F6F43]"
                        >
                          {m.is_active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                          {m.is_active ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMachine(m)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-xs font-bold text-red-700 ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BLOCKED DATES */}
      {activeTab === 'blocked' && profile && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddBlockedDate}
            className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4"
          >
            <h2 className="text-base font-black text-[#1B3A2D] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#1F6F43]" />
              Mark Unavailable Dates
            </h2>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Select Machine</label>
              <select
                value={selectedBlockMachineId}
                onChange={(e) => setSelectedBlockMachineId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {machines.map((m) => (
                  <option key={m.machine_id} value={m.machine_id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={blockForm.startDate}
                  onChange={(e) => setBlockForm((p) => ({ ...p, startDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                <input
                  type="time"
                  required
                  value={blockForm.startTime}
                  onChange={(e) => setBlockForm((p) => ({ ...p, startTime: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">End Date</label>
                <input
                  type="date"
                  required
                  value={blockForm.endDate}
                  onChange={(e) => setBlockForm((p) => ({ ...p, endDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                <input
                  type="time"
                  required
                  value={blockForm.endTime}
                  onChange={(e) => setBlockForm((p) => ({ ...p, endTime: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason (Optional)</label>
              <input
                type="text"
                value={blockForm.reason}
                onChange={(e) => setBlockForm((p) => ({ ...p, reason: e.target.value }))}
                placeholder="e.g., Servicing, offline booking"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={addingBlock}
              className="w-full py-3 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold disabled:opacity-60"
            >
              {addingBlock ? 'Blocking...' : 'Block Selected Dates'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h3 className="text-base font-black text-[#1B3A2D]">Unavailable Windows</h3>
            {loadingBlocked ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-[#1F6F43]" />
              </div>
            ) : blockedDates.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">No blocked dates set for this machine.</p>
            ) : (
              <div className="space-y-2">
                {blockedDates.map((bd) => (
                  <div
                    key={bd.block_id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-800">
                        {formatIstDateTime(bd.blocked_start)} — {formatIstDateTime(bd.blocked_end)}
                      </div>
                      {bd.reason && <div className="text-slate-500 mt-0.5">{bd.reason}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBlock(bd.block_id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-red-700 hover:bg-red-100 font-bold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PROFILE & VERIFICATION */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-3xl bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4"
        >
          <h2 className="text-lg font-black text-[#1B3A2D]">Business Profile & Verification</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Business / Operator Name *</label>
              <input
                type="text"
                required
                value={profileForm.business_name}
                onChange={(e) => setProfileForm((p) => ({ ...p, business_name: e.target.value }))}
                placeholder="e.g., Sri Laxmi Harvesters"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pincode *</label>
              <input
                type="text"
                required
                maxLength={6}
                value={profileForm.pincode}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                }
                placeholder="501510"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <LocationPicker
            lat={profileForm.latitude}
            lng={profileForm.longitude}
            district={profileForm.district}
            address={profileForm.address}
            onChange={(next) =>
              setProfileForm((p) => ({
                ...p,
                latitude: next.lat,
                longitude: next.lng,
                district: next.district,
                address: next.address
              }))
            }
            label="Base Parking Location"
            showDistrict
            showAddress
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Mobile *</label>
              <input
                type="tel"
                required
                value={profileForm.contact_phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, contact_phone: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Emergency / Alternate Phone</label>
              <input
                type="tel"
                value={profileForm.emergency_phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, emergency_phone: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Service Radius (km)</label>
              <input
                type="number"
                min={5}
                max={200}
                value={profileForm.service_radius_km}
                onChange={(e) => setProfileForm((p) => ({ ...p, service_radius_km: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Operating Areas (comma separated)</label>
              <input
                type="text"
                value={profileForm.service_areas_text}
                onChange={(e) => setProfileForm((p) => ({ ...p, service_areas_text: e.target.value }))}
                placeholder="Ibrahimpatnam, Maheshwaram, Kandukur"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
            <div className="text-xs font-bold uppercase text-[#1B3A2D]">
              Owner Verification Proof (Private — Admin Only)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={profileForm.id_proof_type}
                onChange={(e) => setProfileForm((p) => ({ ...p, id_proof_type: e.target.value }))}
                placeholder="Proof type (e.g., RC Book / Aadhaar)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
              <input
                type="text"
                value={profileForm.id_proof_number}
                onChange={(e) => setProfileForm((p) => ({ ...p, id_proof_number: e.target.value }))}
                placeholder="Document / Vehicle RC number"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            {profile ? (
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={docInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleUploadVerificationDoc}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingDoc}
                  onClick={() => docInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-emerald-300 text-[#1F6F43] text-xs font-bold hover:bg-emerald-50"
                >
                  {uploadingDoc ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
                  {uploadingDoc ? 'Uploading...' : 'Upload ID / RC Document'}
                </button>
                {profile.id_proof_doc_path && (
                  <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Document uploaded
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">Save your profile first to enable document upload.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : profile ? 'Save Profile Changes' : 'Create Profile'}
          </button>
        </form>
      )}

      {/* ADD / EDIT MACHINE MODAL */}
      {showMachineModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMachine}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#1B3A2D]">
                {editingMachineId ? 'Edit Machine' : 'Add New Machine'}
              </h3>
              <button type="button" onClick={() => setShowMachineModal(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                <select
                  value={machineForm.category}
                  onChange={(e) => setMachineForm((p) => ({ ...p, category: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  {MACHINERY_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Field Condition *</label>
                <select
                  value={machineForm.soil_type}
                  onChange={(e) => setMachineForm((p) => ({ ...p, soil_type: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  {SOIL_TYPES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Listing Title *</label>
              <input
                type="text"
                required
                value={machineForm.title}
                onChange={(e) => setMachineForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Kuboto Track Paddy Harvester (Chain)"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Brand</label>
                <input
                  type="text"
                  value={machineForm.brand}
                  onChange={(e) => setMachineForm((p) => ({ ...p, brand: e.target.value }))}
                  placeholder="Kubota"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Model</label>
                <input
                  type="text"
                  value={machineForm.model_name}
                  onChange={(e) => setMachineForm((p) => ({ ...p, model_name: e.target.value }))}
                  placeholder="DC-68G"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Year</label>
                <input
                  type="number"
                  min={1980}
                  max={2035}
                  value={machineForm.year_of_manufacture}
                  onChange={(e) => setMachineForm((p) => ({ ...p, year_of_manufacture: e.target.value }))}
                  placeholder="2023"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-50/50 border border-emerald-200 p-4 space-y-3">
              <div className="text-xs font-bold uppercase text-[#1B3A2D]">
                Rental Rates (Set at least one)
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">₹ Per Acre</label>
                  <input
                    type="number"
                    min="0"
                    value={machineForm.price_per_acre}
                    onChange={(e) => setMachineForm((p) => ({ ...p, price_per_acre: e.target.value }))}
                    placeholder="2200"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">₹ Per Hour</label>
                  <input
                    type="number"
                    min="0"
                    value={machineForm.price_per_hour}
                    onChange={(e) => setMachineForm((p) => ({ ...p, price_per_hour: e.target.value }))}
                    placeholder="1800"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">₹ Per Day</label>
                  <input
                    type="number"
                    min="0"
                    value={machineForm.price_per_day}
                    onChange={(e) => setMachineForm((p) => ({ ...p, price_per_day: e.target.value }))}
                    placeholder="9000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Min Acres</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={machineForm.min_acres}
                    onChange={(e) => setMachineForm((p) => ({ ...p, min_acres: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Shifting Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={machineForm.transport_charge}
                    onChange={(e) => setMachineForm((p) => ({ ...p, transport_charge: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Advance Days</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={machineForm.min_advance_days}
                    onChange={(e) => setMachineForm((p) => ({ ...p, min_advance_days: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Suitable Crops</label>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_CROPS.map((crop) => {
                  const selected = machineForm.suitable_crops.includes(crop);
                  return (
                    <button
                      key={crop}
                      type="button"
                      onClick={() => toggleCropSelection(crop)}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                        selected
                          ? 'bg-[#1F6F43] text-white border-[#1F6F43]'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {crop}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">HP / Power</label>
                <input
                  type="text"
                  value={machineForm.horsepower}
                  onChange={(e) => setMachineForm((p) => ({ ...p, horsepower: e.target.value }))}
                  placeholder="68 HP"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Cutting Width</label>
                <input
                  type="text"
                  value={machineForm.cutting_width}
                  onChange={(e) => setMachineForm((p) => ({ ...p, cutting_width: e.target.value }))}
                  placeholder="7 ft"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Fuel</label>
                <input
                  type="text"
                  value={machineForm.fuel_type}
                  onChange={(e) => setMachineForm((p) => ({ ...p, fuel_type: e.target.value }))}
                  placeholder="Diesel"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Driver Included</label>
                <select
                  value={machineForm.operator_included}
                  onChange={(e) => setMachineForm((p) => ({ ...p, operator_included: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowMachineModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingMachine}
                className="px-5 py-2.5 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold disabled:opacity-60"
              >
                {savingMachine ? 'Saving...' : editingMachineId ? 'Update Machine' : 'Add Machine'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REJECT / CANCEL NOTE MODAL */}
      {statusModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (statusModal.targetStatus === 'cancelled' && !statusNote.trim()) {
                showToast('Please enter a reason to cancel an active booking.', 'error');
                return;
              }
              applyBookingStatus(
                statusModal.booking.booking_id,
                statusModal.targetStatus,
                statusNote
              );
            }}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#1B3A2D]">
                {statusModal.targetStatus === 'rejected' ? 'Reject' : 'Cancel'} {statusModal.booking.booking_code}
              </h3>
              <button type="button" onClick={() => setStatusModal(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <textarea
              rows={3}
              required={statusModal.targetStatus === 'cancelled'}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder={
                statusModal.targetStatus === 'cancelled'
                  ? 'Reason required (e.g., machine breakdown, rain)'
                  : 'Optional reason for rejecting this request'
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStatusModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={updatingBookingId === statusModal.booking.booking_id}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold disabled:opacity-60"
              >
                Confirm {statusModal.targetStatus === 'rejected' ? 'Reject' : 'Cancel'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
