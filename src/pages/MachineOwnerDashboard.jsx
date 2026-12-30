import React, { useState, useEffect, useCallback } from 'react';
import {
  BadgeCheck,
  Ban,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  Loader2,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Plus,
  Power,
  Settings,
  ShieldAlert,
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
import { TELANGANA_DISTRICTS } from '../utils/location';
import { getTelanganaDistrictDefault } from '../utils/telanganaDistrictDefaults';
import {
  BOOKING_STATUS_META,
  CATEGORY_LABELS,
  buildGoogleMapsUrl,
  buildTelUrl,
  buildWhatsAppUrl,
  formatInr,
  formatIstDateTime,
  getPrimaryMachineImage
} from '../utils/machineryConstants';

const ACTIVE_STATUSES = new Set(['pending', 'accepted', 'on_the_way', 'work_started']);

const MACHINE_CHOICES = [
  { value: 'paddy_harvester', emoji: '🌾', te: 'వరి కోత మిషన్', en: 'Paddy Harvester', crops: ['Paddy'] },
  { value: 'tractor', emoji: '🚜', te: 'ట్రాక్టర్', en: 'Tractor', crops: ['Paddy', 'Cotton', 'Maize'] },
  { value: 'rotavator', emoji: '⚙️', te: 'రోటవేటర్', en: 'Rotavator', crops: ['Paddy', 'Cotton', 'Maize'] },
  { value: 'combine_harvester', emoji: '🌽', te: 'కంబైన్ హార్వెస్టర్', en: 'Combine Harvester', crops: ['Paddy', 'Maize'] },
  { value: 'ploughing_machine', emoji: '🛠️', te: 'దున్నే మిషన్', en: 'Ploughing Machine', crops: ['Paddy', 'Cotton', 'Chilli'] },
  { value: 'seeder', emoji: '🌱', te: 'నాటు / విత్తన మిషన్', en: 'Seeder / Planter', crops: ['Paddy', 'Cotton', 'Maize'] }
];

const RATE_CHOICES = [
  { value: 'per_acre', te: 'ఎకరానికి', en: 'Per Acre' },
  { value: 'per_hour', te: 'గంటకు', en: 'Per Hour' },
  { value: 'per_day', te: 'రోజుకు', en: 'Per Day' }
];

const CANCEL_REASONS = [
  { value: 'Machine repair / breakdown', label: 'యంత్రం రిపేర్ (Breakdown)' },
  { value: 'Heavy rain / wet field', label: 'వర్షం పడుతోంది (Rain)' },
  { value: 'Already busy on another farm', label: 'వేరే పనిలో ఉన్నాను (Busy)' }
];

function cleanPhone(raw) {
  const trimmed = String(raw || '').trim();
  const plus = trimmed.startsWith('+') ? '+' : '';
  return plus + trimmed.replace(/\D/g, '');
}

function getChoiceMeta(category) {
  return (
    MACHINE_CHOICES.find((c) => c.value === category) || {
      value: category,
      emoji: '🚜',
      te: CATEGORY_LABELS[category] || 'యంత్రం',
      en: CATEGORY_LABELS[category] || 'Machine',
      crops: ['Paddy']
    }
  );
}

function detectRate(machine) {
  if (machine.price_per_acre != null) return { unit: 'per_acre', amount: String(machine.price_per_acre) };
  if (machine.price_per_hour != null) return { unit: 'per_hour', amount: String(machine.price_per_hour) };
  if (machine.price_per_day != null) return { unit: 'per_day', amount: String(machine.price_per_day) };
  return { unit: 'per_acre', amount: '' };
}

function getRateDisplay(machine) {
  if (machine.price_per_acre != null) return `${formatInr(machine.price_per_acre)} / ఎకరం (Acre)`;
  if (machine.price_per_hour != null) return `${formatInr(machine.price_per_hour)} / గంట (Hour)`;
  if (machine.price_per_day != null) return `${formatInr(machine.price_per_day)} / రోజు (Day)`;
  return 'Rate not set';
}

export default function MachineOwnerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('bookings');
  const [bookingFilter, setBookingFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [machines, setMachines] = useState([]);
  const [bookings, setBookings] = useState([]);

  // Simple profile form (used only if profile missing or owner taps Edit)
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({
    business_name: '',
    village: '',
    district: '',
    contact_phone: user?.phone || '',
    latitude: '',
    longitude: '',
    pincode: ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);

  // Simple Add/Edit Machine modal
  const [showMachineModal, setShowMachineModal] = useState(false);
  const [editingMachineId, setEditingMachineId] = useState(null);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [machineForm, setMachineForm] = useState({
    category: 'paddy_harvester',
    rateUnit: 'per_acre',
    rateAmount: '',
    title: '',
    brand: '',
    soil_type: 'both',
    transport_charge: '0',
    min_acres: '1',
    min_advance_days: '2',
    is_active: true
  });
  const [savingMachine, setSavingMachine] = useState(false);
  const [uploadingPhotoId, setUploadingPhotoId] = useState(null);

  // Booking actions
  const [updatingBookingId, setUpdatingBookingId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [selectedCancelReason, setSelectedCancelReason] = useState(CANCEL_REASONS[0].value);

  const hydrateProfile = useCallback(
    (p) => {
      setProfileForm({
        business_name: p?.business_name || '',
        village: p?.address || '',
        district: p?.district || '',
        contact_phone: p?.contact_phone || user?.phone || '',
        latitude: p?.latitude != null ? String(p.latitude) : '',
        longitude: p?.longitude != null ? String(p.longitude) : '',
        pincode: p?.pincode || ''
      });
    },
    [user?.phone]
  );

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const p = await machineryApi.getOwnerProfile();
      setProfile(p);
      hydrateProfile(p);

      if (!p) {
        setMachines([]);
        setBookings([]);
        return;
      }

      const [mList, bList] = await Promise.all([
        machineryApi.getOwnerMachines(),
        machineryApi.getOwnerBookings()
      ]);
      setMachines(mList);
      setBookings(bList);

      // First time UX: if owner has no machines yet, open My Machines directly.
      if (mList.length === 0) {
        setActiveTab('machines');
      } else if (bList.some((b) => b.status === 'pending')) {
        setActiveTab('bookings');
        setBookingFilter('pending');
      }
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'లోడ్ అవ్వలేదు (Load failed)', 'error');
    } finally {
      setLoading(false);
    }
  }, [hydrateProfile, showToast]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleDistrictSelect = (districtName) => {
    const def = getTelanganaDistrictDefault(districtName);
    setProfileForm((prev) => ({
      ...prev,
      district: districtName,
      latitude: String(def.lat),
      longitude: String(def.lng),
      pincode: def.pincode
    }));
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      showToast('ఈ ఫోన్ లో GPS సపోర్ట్ లేదు', 'error');
      return;
    }
    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setProfileForm((prev) => ({
          ...prev,
          latitude: String(Math.round(pos.coords.latitude * 1000000) / 1000000),
          longitude: String(Math.round(pos.coords.longitude * 1000000) / 1000000)
        }));
        setDetectingGps(false);
        showToast('మీ లొకేషన్ సేవ్ అయింది! (GPS Ready)', 'success');
      },
      () => {
        setDetectingGps(false);
        showToast('GPS దొరకలేదు — జిల్లా సెలెక్ట్ చేస్తే సరిపోతుంది', 'info');
      },
      { timeout: 8000 }
    );
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const village = profileForm.village.trim();
    const district = profileForm.district.trim();
    const phoneClean = cleanPhone(profileForm.contact_phone);

    if (!district) {
      showToast('దయచేసి జిల్లా ఎంచుకోండి (Select District)', 'error');
      return;
    }
    if (!village) {
      showToast('దయచేసి మీ గ్రామం / ఊరు పేరు రాయండి', 'error');
      return;
    }
    if (!/^\+?[0-9]{10,15}$/.test(phoneClean)) {
      showToast('సరైన 10 నంబర్ల ఫోన్ నంబర్ రాయండి', 'error');
      return;
    }

    const def = getTelanganaDistrictDefault(district);
    const latNum = profileForm.latitude !== '' ? Number(profileForm.latitude) : def.lat;
    const lngNum = profileForm.longitude !== '' ? Number(profileForm.longitude) : def.lng;
    const pin = /^[0-9]{6}$/.test(profileForm.pincode) ? profileForm.pincode : def.pincode;
    const safeAddress = village.length < 5 ? `${village}, ${district}` : village;
    const safeBusinessName =
      profileForm.business_name.trim().length >= 2
        ? profileForm.business_name.trim()
        : `${user?.name || 'Owner'} Machinery`;

    const payload = {
      business_name: safeBusinessName,
      address: safeAddress,
      district,
      state: 'Telangana',
      pincode: pin,
      latitude: Number.isFinite(latNum) ? latNum : def.lat,
      longitude: Number.isFinite(lngNum) ? lngNum : def.lng,
      service_radius_km: 30,
      service_areas: [district],
      contact_phone: phoneClean
    };

    setSavingProfile(true);
    try {
      const saved = profile
        ? await machineryApi.updateOwnerProfile(payload)
        : await machineryApi.createOwnerProfile(payload);
      setProfile(saved);
      hydrateProfile(saved);
      setShowProfileModal(false);
      showToast('సేవ్ అయింది! (Saved)', 'success');
      if (!profile) {
        setActiveTab('machines');
        await loadWorkspace();
      }
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'సేవ్ కాలేదు (Failed)', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  // Machine actions
  const openAddMachine = () => {
    setEditingMachineId(null);
    setShowMoreOptions(false);
    setMachineForm({
      category: 'paddy_harvester',
      rateUnit: 'per_acre',
      rateAmount: '',
      title: '',
      brand: '',
      soil_type: 'both',
      transport_charge: '0',
      min_acres: '1',
      min_advance_days: '2',
      is_active: true
    });
    setShowMachineModal(true);
  };

  const openEditMachine = (m) => {
    const rate = detectRate(m);
    setEditingMachineId(m.machine_id);
    setShowMoreOptions(false);
    setMachineForm({
      category: m.category || 'paddy_harvester',
      rateUnit: rate.unit,
      rateAmount: rate.amount,
      title: m.title || '',
      brand: m.brand || '',
      soil_type: m.soil_type || 'both',
      transport_charge: String(m.transport_charge ?? 0),
      min_acres: String(m.min_acres ?? 1),
      min_advance_days: String(m.min_advance_days ?? 2),
      is_active: Boolean(m.is_active)
    });
    setShowMachineModal(true);
  };

  const handleSaveMachine = async (e) => {
    e.preventDefault();
    const rateNum = Number(machineForm.rateAmount);
    if (!Number.isFinite(rateNum) || rateNum <= 0) {
      showToast('దయచేసి ధర (₹ Rate) రాయండి', 'error');
      return;
    }

    const meta = getChoiceMeta(machineForm.category);
    const autoTitle =
      machineForm.title.trim().length >= 3
        ? machineForm.title.trim()
        : `${meta.en} (${meta.te})`;

    const payload = {
      category: machineForm.category,
      title: autoTitle,
      brand: machineForm.brand.trim() || null,
      soil_type: machineForm.soil_type || 'both',
      suitable_crops: meta.crops,
      specs: { operator_included: 'Yes' },
      price_per_acre: machineForm.rateUnit === 'per_acre' ? rateNum : null,
      price_per_hour: machineForm.rateUnit === 'per_hour' ? rateNum : null,
      price_per_day: machineForm.rateUnit === 'per_day' ? rateNum : null,
      min_acres: Math.max(0, Number(machineForm.min_acres || 1)),
      transport_charge: Math.max(0, Number(machineForm.transport_charge || 0)),
      min_advance_days: Math.min(30, Math.max(0, Math.round(Number(machineForm.min_advance_days ?? 2)))),
      is_active: Boolean(machineForm.is_active)
    };

    setSavingMachine(true);
    try {
      if (editingMachineId) {
        await machineryApi.updateOwnerMachine(editingMachineId, payload);
        showToast('యంత్రం వివరాలు మారాయి! (Updated)', 'success');
      } else {
        await machineryApi.createOwnerMachine(payload);
        showToast('యంత్రం యాడ్ అయింది! ఇప్పుడు ఫోటో పెట్టండి.', 'success');
      }
      setShowMachineModal(false);
      await loadWorkspace();
      setActiveTab('machines');
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'సేవ్ కాలేదు (Failed)', 'error');
    } finally {
      setSavingMachine(false);
    }
  };

  const handleToggleAvailable = async (m) => {
    const next = !m.is_active;
    try {
      await machineryApi.updateOwnerMachine(m.machine_id, { is_active: next });
      setMachines((prev) =>
        prev.map((x) => (x.machine_id === m.machine_id ? { ...x, is_active: next } : x))
      );
      showToast(
        next ? 'ఖాళీగా ఉంది — ON (Available)' : 'బిజీగా ఉంది — OFF (Hidden)',
        'info'
      );
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'మార్చలేకపోయాము', 'error');
    }
  };

  const handleDeleteMachine = async (m) => {
    if (!window.confirm(`"${m.title}" ను తీసేయాలా? (Delete?)`)) return;
    try {
      await machineryApi.deleteOwnerMachine(m.machine_id);
      showToast('తీసేసాము (Deleted)', 'info');
      await loadWorkspace();
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          err?.message ||
          'పాత బుకింగ్స్ ఉన్నాయి — ON/OFF బటన్ వాడి ఆఫ్ చేయండి.',
        'error'
      );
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
      showToast('ఫోటో యాడ్ అయింది! (Photo uploaded)', 'success');
      const mList = await machineryApi.getOwnerMachines();
      setMachines(mList);
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'ఫోటో అప్‌లోడ్ కాలేదు', 'error');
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
      showToast('ఫోటో తీసేసాము', 'info');
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'తీసేయలేకపోయాము', 'error');
    }
  };

  // Booking updates
  const applyBookingStatus = async (bookingId, status, note = '') => {
    setUpdatingBookingId(bookingId);
    try {
      await machineryApi.updateOwnerBookingStatus(bookingId, { status, note });
      showToast(
        status === 'accepted'
          ? 'ఒప్పుకున్నారు! (Accepted)'
          : status === 'on_the_way'
          ? 'బయలుదేరారని అప్‌డేట్ అయింది!'
          : status === 'work_started'
          ? 'పని మొదలైంది!'
          : status === 'completed'
          ? 'పని అయిపోయింది! (Completed)'
          : 'అప్‌డేట్ అయింది!',
        'success'
      );
      setCancelTarget(null);
      const bList = await machineryApi.getOwnerBookings();
      setBookings(bList);
    } catch (err) {
      showToast(err?.response?.data?.message || err?.message || 'అప్‌డేట్ కాలేదు', 'error');
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const handleRejectBooking = (b) => {
    if (!window.confirm(`ఈ బుకింగ్ (${b.booking_code}) వద్దు అని తిప్పి పంపాలా?`)) return;
    applyBookingStatus(b.booking_id, 'rejected', 'Not available for this slot');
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

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-9 h-9 animate-spin text-[#1F6F43]" />
        <span className="text-sm font-bold">లోడ్ అవుతోంది... (Loading...)</span>
      </div>
    );
  }

  // First-time fallback if owner account has no provider profile yet
  if (!profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-10">
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-emerald-200 shadow-lg p-6 space-y-4"
        >
          <div className="text-center space-y-1">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-[#1F6F43] flex items-center justify-center mx-auto">
              <Tractor className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-black text-[#1B3A2D]">మీ ఊరు వివరాలు చెప్పండి</h1>
            <p className="text-xs text-slate-500">Quick 1-minute setup (తర్వాత వెంటనే యంత్రం యాడ్ చేయొచ్చు)</p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              గ్రామం / ఊరు (Village / Town) *
            </label>
            <input
              type="text"
              required
              value={profileForm.village}
              onChange={(e) => setProfileForm((p) => ({ ...p, village: e.target.value }))}
              placeholder="ఉదా: ఇబ్రహీంపట్నం"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              జిల్లా (District) *
            </label>
            <select
              required
              value={profileForm.district}
              onChange={(e) => handleDistrictSelect(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white text-base"
            >
              <option value="">జిల్లా ఎంచుకోండి (Select)</option>
              {TELANGANA_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ఫోన్ నంబర్ (Mobile) *
            </label>
            <input
              type="tel"
              required
              inputMode="tel"
              value={profileForm.contact_phone}
              onChange={(e) => setProfileForm((p) => ({ ...p, contact_phone: e.target.value }))}
              placeholder="9876543210"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base"
            />
          </div>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={detectingGps}
            className="w-full py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-[#1F6F43] text-sm font-bold flex items-center justify-center gap-2"
          >
            <Navigation className="w-4 h-4" />
            {detectingGps ? 'వెతుకుతున్నాము...' : 'నా లొకేషన్ తీసుకో (GPS - ఐచ్ఛికం)'}
          </button>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full py-3.5 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-base font-black disabled:opacity-60"
          >
            {savingProfile ? 'సేవ్ అవుతోంది...' : 'సేవ్ చేసి మొదలుపెట్టండి (Save)'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5">
      {/* Simple Friendly Header */}
      <div className="bg-gradient-to-r from-[#1B3A2D] to-[#1F6F43] rounded-3xl p-5 sm:p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-200">
            <Tractor className="w-4 h-4 text-amber-300" />
            <span>యంత్రం యజమాని (Machine Owner)</span>
            {profile.approval_status === 'approved' && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white text-[#1F6F43] text-[10px] font-black ml-1">
                <BadgeCheck className="w-3 h-3" /> Verified
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-black">
            నమస్తే, {user?.name || profile.business_name}!
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {profile.address}, {profile.district}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            hydrateProfile(profile);
            setShowProfileModal(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white"
        >
          <Settings className="w-4 h-4" />
          ఊరు / ఫోన్ మార్చు
        </button>
      </div>

      {/* Simple Review Notice */}
      {profile.approval_status !== 'approved' && (
        <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-amber-950">
          <ShieldAlert className="w-6 h-6 shrink-0 text-amber-600 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-sm font-black">
              మీ అకౌంట్ చెక్ చేస్తున్నాము (Account Under Review)
            </div>
            <p className="text-xs leading-relaxed">
              ఇప్పుడు కింద <strong>"నా యంత్రాలు"</strong> లో మీ మిషన్ & ఫోటో యాడ్ చేయండి. అడ్మిన్ OK చేసిన తర్వాత రైతులకు కనిపిస్తుంది.
              {profile.rejection_reason && (
                <span className="block mt-1 text-red-700 font-bold">
                  కారణం: {profile.rejection_reason}
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* 2 HUGE Primary Tabs */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`py-4 px-3 rounded-2xl border-2 font-black text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${
            activeTab === 'bookings'
              ? 'bg-[#1F6F43] text-white border-[#1F6F43] shadow-md'
              : 'bg-white text-slate-700 border-slate-200'
          }`}
        >
          <span>📞 బుకింగ్స్</span>
          {pendingBookings.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-[#1B3A2D] text-xs font-black">
              {pendingBookings.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('machines')}
          className={`py-4 px-3 rounded-2xl border-2 font-black text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${
            activeTab === 'machines'
              ? 'bg-[#1F6F43] text-white border-[#1F6F43] shadow-md'
              : 'bg-white text-slate-700 border-slate-200'
          }`}
        >
          <span>🚜 నా యంత్రాలు ({machines.length})</span>
        </button>
      </div>

      {/* TAB 1: BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'pending', label: `కొత్తవి (${pendingBookings.length})` },
              { id: 'active', label: `ఉన్నవి (${activeBookings.length})` },
              { id: 'history', label: `అయిపోయినవి (${historyBookings.length})` }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBookingFilter(f.id)}
                className={`py-2.5 px-2 rounded-xl border text-xs sm:text-sm font-bold ${
                  bookingFilter === f.id
                    ? 'bg-emerald-50 text-[#1F6F43] border-[#1F6F43]'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {displayedBookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
              <div className="text-3xl">📭</div>
              <div className="text-base font-black text-[#1B3A2D]">
                ఇక్కడ బుకింగ్స్ ఏమీ లేవు
              </div>
              <p className="text-xs text-slate-500">
                No {bookingFilter} bookings right now.
              </p>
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
                    className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <span className={`inline-block px-3 py-1 rounded-full border text-xs font-black ${meta.bg} ${meta.text} ${meta.border}`}>
                          {meta.label}
                        </span>
                        <h3 className="text-lg font-black text-[#1B3A2D]">
                          {b.farmer?.name || 'రైతు (Farmer)'}
                        </h3>
                        <p className="text-sm font-bold text-slate-700">
                          {b.machine?.title || CATEGORY_LABELS[b.machine?.category] || 'Machine'}
                        </p>
                        <p className="text-sm text-slate-600">
                          📅 <strong>{formatIstDateTime(b.booking_start)}</strong>
                        </p>
                        <p className="text-sm text-slate-600">
                          🌾 {b.crop_type}{b.acres ? ` • ${b.acres} ఎకరాలు (Acres)` : ''}
                        </p>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2 text-right">
                        <div className="text-[11px] font-bold text-slate-500">మొత్తం (Total)</div>
                        <div className="text-2xl font-black text-[#1F6F43]">
                          {formatInr(b.estimated_total)}
                        </div>
                      </div>
                    </div>

                    {/* Quick Call / WhatsApp / Map */}
                    <div className="grid grid-cols-3 gap-2">
                      {farmerPhone ? (
                        <>
                          <a
                            href={buildTelUrl(farmerPhone)}
                            className="py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
                          >
                            <Phone className="w-4 h-4 text-[#1F6F43]" />
                            ఫోన్
                          </a>
                          <a
                            href={buildWhatsAppUrl(
                              farmerPhone,
                              `నమస్కారం, మీ బుకింగ్ ${b.booking_code} గురించి మాట్లాడుతున్నాము.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#1F6F43] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="w-4 h-4" />
                            WhatsApp
                          </a>
                        </>
                      ) : (
                        <div className="col-span-2" />
                      )}
                      <a
                        href={buildGoogleMapsUrl(b.field_lat, b.field_lng)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
                      >
                        <MapPin className="w-4 h-4" />
                        పొలం మ్యాప్
                      </a>
                    </div>

                    {/* BIG Action Buttons */}
                    {b.status === 'pending' && (
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => applyBookingStatus(b.booking_id, 'accepted')}
                          className="py-3.5 rounded-2xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          ఒప్పుకోండి (OK)
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRejectBooking(b)}
                          className="py-3.5 rounded-2xl bg-red-50 border-2 border-red-200 text-red-700 font-black text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                          <XCircle className="w-5 h-5" />
                          వద్దు (No)
                        </button>
                      </div>
                    )}

                    {b.status === 'accepted' && (
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => applyBookingStatus(b.booking_id, 'on_the_way')}
                          className="col-span-2 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                          <Truck className="w-5 h-5" />
                          బయలుదేరాను (On the Way)
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setCancelTarget(b);
                            setSelectedCancelReason(CANCEL_REASONS[0].value);
                          }}
                          className="py-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1"
                        >
                          <Ban className="w-4 h-4" />
                          రద్దు
                        </button>
                      </div>
                    )}

                    {b.status === 'on_the_way' && (
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => applyBookingStatus(b.booking_id, 'work_started')}
                          className="col-span-2 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                          <Wrench className="w-5 h-5" />
                          పని మొదలైంది (Start)
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setCancelTarget(b);
                            setSelectedCancelReason(CANCEL_REASONS[0].value);
                          }}
                          className="py-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-1"
                        >
                          <Ban className="w-4 h-4" />
                          రద్దు
                        </button>
                      </div>
                    )}

                    {b.status === 'work_started' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => applyBookingStatus(b.booking_id, 'completed')}
                        className="w-full py-3.5 rounded-2xl bg-green-700 hover:bg-green-800 text-white font-black text-base flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        పని అయిపోయింది (Done)
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY MACHINES */}
      {activeTab === 'machines' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={openAddMachine}
            className="w-full py-4 rounded-2xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white font-black text-base shadow-md flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            కొత్త యంత్రం యాడ్ చేయండి (Add Machine)
          </button>

          {machines.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-dashed border-emerald-200 p-10 text-center space-y-2">
              <div className="text-4xl">🚜</div>
              <h3 className="text-base font-black text-[#1B3A2D]">
                ఇంకా యంత్రాలు ఏమీ యాడ్ చేయలేదు
              </h3>
              <p className="text-xs text-slate-500">
                పైన గ్రీన్ బటన్ నొక్కి మీ హార్వెస్టర్ లేదా ట్రాక్టర్ ధర & ఫోటో పెట్టండి.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {machines.map((m) => {
                const imgs = m.images || [];
                const primaryImg = getPrimaryMachineImage(m);
                const meta = getChoiceMeta(m.category);

                return (
                  <div
                    key={m.machine_id}
                    className="bg-white rounded-3xl border-2 border-slate-200 shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className="h-44 bg-emerald-50 relative flex items-center justify-center">
                      {primaryImg ? (
                        <img src={primaryImg} alt={m.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-6xl">{meta.emoji}</div>
                      )}
                      {imgs.length < 5 && (
                        <label className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-[#1B3A2D] shadow-md text-xs font-black cursor-pointer">
                          {uploadingPhotoId === m.machine_id ? (
                            <Loader2 className="w-4 h-4 animate-spin text-[#1F6F43]" />
                          ) : (
                            <Camera className="w-4 h-4 text-[#1F6F43]" />
                          )}
                          ఫోటో పెట్టండి ({imgs.length}/5)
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

                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div>
                        <h3 className="text-lg font-black text-[#1B3A2D]">{m.title}</h3>
                        <div className="text-xl font-black text-[#1F6F43] mt-0.5">
                          {getRateDisplay(m)}
                        </div>
                      </div>

                      {imgs.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {imgs.map((img) => (
                            <div
                              key={img.image_id}
                              className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-slate-200"
                            >
                              <img src={img.public_url} alt="" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => handleDeletePhoto(m.machine_id, img.image_id)}
                                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center"
                                aria-label="Remove photo"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* HUGE ON / OFF Availability Switch */}
                      <button
                        type="button"
                        onClick={() => handleToggleAvailable(m)}
                        className={`w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all border-2 ${
                          m.is_active
                            ? 'bg-emerald-50 border-[#1F6F43] text-[#1F6F43]'
                            : 'bg-red-50 border-red-300 text-red-700'
                        }`}
                      >
                        <Power className="w-5 h-5" />
                        {m.is_active
                          ? 'ఖాళీగా ఉంది — ON (Available)'
                          : 'బిజీగా ఉంది — OFF (Busy)'}
                      </button>

                      <div className="grid grid-cols-2 gap-2 pt-1 mt-auto">
                        <button
                          type="button"
                          onClick={() => openEditMachine(m)}
                          className="py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5"
                        >
                          <Edit3 className="w-4 h-4" />
                          ధర మార్చు (Edit)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMachine(m)}
                          className="py-2.5 rounded-xl border border-red-200 bg-red-50 text-xs font-bold text-red-700 flex items-center justify-center gap-1.5"
                        >
                          <Trash2 className="w-4 h-4" />
                          తీసేయి (Delete)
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

      {/* SIMPLE ADD / EDIT MACHINE MODAL */}
      {showMachineModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMachine}
            className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#1B3A2D]">
                {editingMachineId ? 'ధర / వివరాలు మార్చండి' : 'మీ యంత్రం వివరాలు'}
              </h3>
              <button type="button" onClick={() => setShowMachineModal(false)} className="p-1">
                <X className="w-6 h-6 text-slate-500" />
              </button>
            </div>

            {/* 1. Tap Machine Icon */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-2">
                1. ఏ యంత్రం? (Tap Machine)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {MACHINE_CHOICES.map((c) => {
                  const selected = machineForm.category === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setMachineForm((p) => ({ ...p, category: c.value }))}
                      className={`p-3 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all ${
                        selected
                          ? 'bg-emerald-50 border-[#1F6F43] text-[#1B3A2D]'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="text-2xl shrink-0">{c.emoji}</span>
                      <div className="leading-tight">
                        <div className="text-xs font-black">{c.te}</div>
                        <div className="text-[10px] text-slate-500">{c.en}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Rate Type + Amount */}
            <div className="space-y-3">
              <label className="block text-xs font-black text-slate-700">
                2. అద్దె ఎంత? (Rate in ₹)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {RATE_CHOICES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setMachineForm((p) => ({ ...p, rateUnit: r.value }))}
                    className={`py-2.5 px-1 rounded-xl border-2 text-center leading-tight ${
                      machineForm.rateUnit === r.value
                        ? 'bg-[#1F6F43] text-white border-[#1F6F43]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    <div className="text-xs font-black">{r.te}</div>
                    <div className="text-[10px] opacity-85">{r.en}</div>
                  </button>
                ))}
              </div>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-[#1F6F43]">
                  ₹
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  min="1"
                  value={machineForm.rateAmount}
                  onChange={(e) => setMachineForm((p) => ({ ...p, rateAmount: e.target.value }))}
                  placeholder="ఉదా: 2400"
                  className="w-full pl-10 pr-4 py-3.5 rounded-2xl border-2 border-slate-300 focus:border-[#1F6F43] focus:outline-none text-2xl font-black text-[#1B3A2D]"
                />
              </div>
            </div>

            {/* Optional Extra Details (collapsed by default) */}
            <div className="border-t border-slate-100 pt-2">
              <button
                type="button"
                onClick={() => setShowMoreOptions((v) => !v)}
                className="w-full py-2 flex items-center justify-between text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                <span>మరిన్ని వివరాలు — ఐచ్ఛికం (More Options)</span>
                {showMoreOptions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showMoreOptions && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      యంత్రం పేరు (Custom Name)
                    </label>
                    <input
                      type="text"
                      value={machineForm.title}
                      onChange={(e) => setMachineForm((p) => ({ ...p, title: e.target.value }))}
                      placeholder="ఉదా: Kubota DC-68G"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      రవాణా ఖర్చు ₹ (Shifting)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={machineForm.transport_charge}
                      onChange={(e) => setMachineForm((p) => ({ ...p, transport_charge: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      కనీస ఎకరాలు (Min Acres)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={machineForm.min_acres}
                      onChange={(e) => setMachineForm((p) => ({ ...p, min_acres: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      పొలం రకం (Soil)
                    </label>
                    <select
                      value={machineForm.soil_type}
                      onChange={(e) => setMachineForm((p) => ({ ...p, soil_type: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                    >
                      <option value="both">రెండు (Wet & Dry)</option>
                      <option value="wet">బురద (Wet / Chain)</option>
                      <option value="dry">పొడి (Dry / Tyre)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      ముందస్తు రోజులు (Advance)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={machineForm.min_advance_days}
                      onChange={(e) => setMachineForm((p) => ({ ...p, min_advance_days: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={savingMachine}
              className="w-full py-4 rounded-2xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white font-black text-base disabled:opacity-60"
            >
              {savingMachine ? 'సేవ్ అవుతోంది...' : '✅ సేవ్ చేయండి (Save Machine)'}
            </button>
          </form>
        </div>
      )}

      {/* SIMPLE EDIT PROFILE MODAL */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#1B3A2D]">ఊరు / ఫోన్ మార్చుకోండి</h3>
              <button type="button" onClick={() => setShowProfileModal(false)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">గ్రామం / ఊరు (Village) *</label>
              <input
                type="text"
                required
                value={profileForm.village}
                onChange={(e) => setProfileForm((p) => ({ ...p, village: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">జిల్లా (District) *</label>
              <select
                required
                value={profileForm.district}
                onChange={(e) => handleDistrictSelect(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
              >
                <option value="">జిల్లా ఎంచుకోండి</option>
                {TELANGANA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">ఫోన్ నంబర్ (Mobile) *</label>
              <input
                type="tel"
                required
                value={profileForm.contact_phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, contact_phone: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={handleUseGps}
              disabled={detectingGps}
              className="w-full py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-[#1F6F43] text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Navigation className="w-4 h-4" />
              {detectingGps ? 'వెతుకుతున్నాము...' : 'నా లొకేషన్ తీసుకో (GPS - ఐచ్ఛికం)'}
            </button>
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-3 rounded-xl bg-[#1F6F43] text-white font-black text-sm disabled:opacity-60"
            >
              {savingProfile ? 'సేవ్ అవుతోంది...' : 'సేవ్ చేయండి (Save)'}
            </button>
          </form>
        </div>
      )}

      {/* SIMPLE TAP-REASON CANCEL MODAL */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#1B3A2D]">ఎందుకు రద్దు చేస్తున్నారు?</h3>
              <button type="button" onClick={() => setCancelTarget(null)}>
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="space-y-2">
              {CANCEL_REASONS.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setSelectedCancelReason(r.value)}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-bold ${
                    selectedCancelReason === r.value
                      ? 'bg-red-50 border-red-400 text-red-800'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={updatingBookingId === cancelTarget.booking_id}
              onClick={() => applyBookingStatus(cancelTarget.booking_id, 'cancelled', selectedCancelReason)}
              className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-sm disabled:opacity-60"
            >
              రద్దు చేయండి (Confirm Cancel)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
