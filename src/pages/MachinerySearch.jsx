import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Tractor,
  Wheat,
  Wrench,
  Sprout,
  Search,
  SlidersHorizontal,
  Calendar,
  CalendarCheck,
  AlertTriangle,
  Scale,
  X,
  Star,
  BadgeCheck,
  Loader2,
  MapPin
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { machineryApi } from '../services/machineryApi';
import LocationPicker from '../components/machinery/LocationPicker';
import MachineCard from '../components/machinery/MachineCard';
import {
  MACHINERY_CATEGORIES,
  CATEGORY_LABELS,
  COMMON_CROPS,
  BOOKING_TIME_SLOTS,
  SOIL_BADGE_LABELS,
  getTodayIstDate,
  addDaysToIsoDate,
  buildIstSlotIso,
  formatInr,
  getMachineRateSummary
} from '../utils/machineryConstants';

const CATEGORY_ICON_MAP = {
  paddy_harvester: Wheat,
  combine_harvester: Tractor,
  tractor: Tractor,
  rotavator: Wrench,
  ploughing_machine: Wrench,
  seeder: Sprout,
  transplanter: Sprout,
  drone_sprayer: Sprout,
  other: Tractor
};

export default function MachinerySearch() {
  const { user } = useAuth();
  const todayIst = useMemo(() => getTodayIstDate(), []);
  const defaultBookingDate = useMemo(() => addDaysToIsoDate(todayIst, 2), [todayIst]);

  const [category, setCategory] = useState('');
  const [crop, setCrop] = useState('');
  const [soilType, setSoilType] = useState('');
  const [pricingUnit, setPricingUnit] = useState('');
  const [acres, setAcres] = useState('2');
  const [selectedDate, setSelectedDate] = useState(defaultBookingDate);
  const [slotId, setSlotId] = useState('morning');
  const [district, setDistrict] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [radiusKm, setRadiusKm] = useState(50);
  const [sort, setSort] = useState('distance');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [showFilters, setShowFilters] = useState(true);

  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [compareList, setCompareList] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const isShortNotice = Boolean(selectedDate && selectedDate < defaultBookingDate);

  const runSearch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        category: category || undefined,
        crop: crop || undefined,
        soil_type: soilType || undefined,
        pricing_unit: pricingUnit || undefined,
        district: district || undefined,
        radius_km: radiusKm,
        sort,
        only_available: onlyAvailable && selectedDate ? true : undefined
      };

      if (lat !== '' && lng !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))) {
        params.lat = Number(lat);
        params.lng = Number(lng);
      }

      if (selectedDate) {
        const slot = BOOKING_TIME_SLOTS.find((s) => s.id === slotId) || BOOKING_TIME_SLOTS[0];
        const { startIso, endIso } = buildIstSlotIso(
          selectedDate,
          slot.startTime,
          selectedDate,
          slot.endTime
        );
        params.start = startIso;
        params.end = endIso;
      }

      const result = await machineryApi.searchMachinery(params);
      setMachines(result);
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || 'Could not load nearby machinery.'
      );
    } finally {
      setLoading(false);
    }
  }, [category, crop, soilType, pricingUnit, district, lat, lng, radiusKm, sort, onlyAvailable, selectedDate, slotId]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  const handleToggleCompare = (machine) => {
    setCompareList((prev) => {
      const exists = prev.some((item) => item.machine_id === machine.machine_id);
      if (exists) return prev.filter((item) => item.machine_id !== machine.machine_id);
      if (prev.length >= 3) return prev;
      return [...prev, machine];
    });
  };

  const bookingQuery = useMemo(() => {
    const q = new URLSearchParams();
    if (crop) q.set('crop', crop);
    if (acres) q.set('acres', acres);
    if (selectedDate) q.set('date', selectedDate);
    if (slotId) q.set('slot', slotId);
    if (pricingUnit) q.set('unit', pricingUnit);
    if (lat !== '' && lng !== '') {
      q.set('lat', String(lat));
      q.set('lng', String(lng));
    }
    return q.toString();
  }, [crop, acres, selectedDate, slotId, pricingUnit, lat, lng]);

  const clearFilters = () => {
    setCategory('');
    setCrop('');
    setSoilType('');
    setPricingUnit('');
    setDistrict('');
    setLat('');
    setLng('');
    setRadiusKm(50);
    setSelectedDate(defaultBookingDate);
    setSlotId('morning');
    setOnlyAvailable(false);
    setSort('distance');
  };

  const estimateCompareAcreTotal = (m) => {
    const areaNum = Number(acres);
    if (m.price_per_acre != null && Number.isFinite(areaNum) && areaNum > 0) {
      return formatInr(Number(m.price_per_acre) * areaNum + Number(m.transport_charge || 0));
    }
    return '—';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#1B3A2D] via-[#1F6F43] to-[#2d8b58] rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-emerald-100">
            <Tractor className="w-3.5 h-3.5" />
            <span>Verified Harvesters & Farm Machinery • Telangana</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Book Farm Machinery
          </h1>
          <p className="text-emerald-100/85 text-sm max-w-xl">
            Find nearby paddy harvesters, combine harvesters, tractors, and rotavators. Compare transparent rates and book 2–3 days ahead to avoid peak-season rush.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          {user?.role === 'farmer' && (
            <Link
              to="/my-bookings"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#1B3A2D] text-sm font-bold hover:bg-emerald-50 transition-colors shadow-sm"
            >
              <CalendarCheck className="w-4 h-4 text-[#1F6F43]" />
              My Bookings
            </Link>
          )}
          {user?.role === 'machine_owner' && (
            <Link
              to="/machine-owner/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#1B3A2D] text-sm font-bold hover:bg-emerald-50 transition-colors shadow-sm"
            >
              <Tractor className="w-4 h-4 text-[#1F6F43]" />
              Manage My Machines
            </Link>
          )}
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-bold border border-white/25 transition-colors md:hidden"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {showFilters ? 'Hide Filters' : 'Filters'}
          </button>
        </div>
      </div>

      {/* Category Quick Tiles */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`shrink-0 px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
            category === ''
              ? 'bg-[#1F6F43] text-white border-[#1F6F43] shadow-sm'
              : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
          }`}
        >
          <Search className="w-4 h-4" />
          All Machines
        </button>
        {MACHINERY_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICON_MAP[cat.value] || Tractor;
          const active = category === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(active ? '' : cat.value)}
              className={`shrink-0 px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all ${
                active
                  ? 'bg-[#1F6F43] text-white border-[#1F6F43] shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {cat.short}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Filter Panel */}
        {showFilters && (
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-[#1B3A2D] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#1F6F43]" />
                Search & Filters
              </h2>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#1F6F43] hover:underline"
              >
                Reset
              </button>
            </div>

            <LocationPicker
              lat={lat}
              lng={lng}
              district={district}
              onChange={(next) => {
                setLat(next.lat);
                setLng(next.lng);
                setDistrict(next.district);
              }}
              label="Your Village / Field"
              showDistrict
            />

            {lat !== '' && lng !== '' && (
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Search Distance</span>
                  <span className="text-[#1F6F43] font-bold">Within {radiusKm} km</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={150}
                  step={5}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="w-full accent-[#1F6F43]"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Crop</label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
                >
                  <option value="">Any Crop</option>
                  {COMMON_CROPS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Farmland (Acres)
                </label>
                <input
                  type="number"
                  min={0.5}
                  max={500}
                  step={0.5}
                  value={acres}
                  onChange={(e) => setAcres(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Field Condition
                </label>
                <select
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
                >
                  <option value="">Wet & Dry</option>
                  <option value="wet">Wet / Muddy (Chain)</option>
                  <option value="dry">Dry (Tyre)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rate Basis</label>
                <select
                  value={pricingUnit}
                  onChange={(e) => setPricingUnit(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
                >
                  <option value="">Any Rate</option>
                  <option value="per_acre">Per Acre</option>
                  <option value="per_hour">Per Hour</option>
                  <option value="per_day">Per Day</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3.5">
              <div className="text-xs font-bold text-[#1B3A2D] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#1F6F43]" />
                Preferred Service Date & Slot
              </div>
              <input
                type="date"
                min={todayIst}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
              />
              <select
                value={slotId}
                onChange={(e) => setSlotId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
              >
                {BOOKING_TIME_SLOTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>

              {isShortNotice && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>
                    Most machines require <strong>2+ days advance notice</strong> (from {defaultBookingDate}). For urgent harvesting, use the <strong>Call</strong> or <strong>WhatsApp</strong> button on any card.
                  </span>
                </div>
              )}

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#1F6F43]"
                />
                Show only available for this slot
              </label>
            </div>

            <button
              type="button"
              onClick={runSearch}
              className="w-full py-3 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
            >
              <Search className="w-4 h-4" />
              Find Machines
            </button>
          </div>
        )}

        {/* Right Results Panel */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 px-4 py-3">
            <div className="text-sm font-bold text-[#1B3A2D]">
              {loading ? 'Searching machinery...' : `${machines.length} machine(s) found`}
              {district && <span className="text-slate-500 font-medium"> in {district}</span>}
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-500">Sort by:</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30"
              >
                <option value="distance">Nearest Distance</option>
                <option value="price">Lowest Rate</option>
                <option value="rating">Highest Rating</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 font-medium">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-16 flex flex-col items-center justify-center gap-3 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin text-[#1F6F43]" />
              <span className="text-sm font-semibold">Loading verified machinery...</span>
            </div>
          ) : machines.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#1F6F43] flex items-center justify-center mx-auto">
                <MapPin className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-black text-[#1B3A2D]">No matching machinery found</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Try increasing the distance radius, switching crop or soil condition to "All", or unchecking "Show only available".
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-5 py-2.5 rounded-xl bg-[#1F6F43] text-white text-sm font-bold hover:bg-[#1B3A2D] transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {machines.map((machine) => (
                <MachineCard
                  key={machine.machine_id}
                  machine={machine}
                  isCompared={compareList.some((m) => m.machine_id === machine.machine_id)}
                  onToggleCompare={handleToggleCompare}
                  bookingQuery={bookingQuery}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Compare Bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94vw] max-w-2xl bg-[#1B3A2D] text-white rounded-2xl shadow-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border border-emerald-700">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Scale className="w-4 h-4 text-emerald-300" />
            <span>{compareList.length} selected for comparison (max 3)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareList([])}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setShowCompareModal(true)}
              className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#1B3A2D] text-xs font-black"
            >
              Compare Prices
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[85vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-emerald-50/50">
              <h3 className="text-base font-black text-[#1B3A2D] flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#1F6F43]" />
                Compare Machinery Rates
              </h3>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="p-2 rounded-lg hover:bg-slate-200/70 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto p-6">
              <table className="w-full text-sm border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-slate-200 text-left">
                    <th className="py-2 pr-4 text-xs uppercase text-slate-500">Feature</th>
                    {compareList.map((m) => (
                      <th key={m.machine_id} className="py-2 px-3 font-black text-[#1B3A2D]">
                        {m.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-500">Category</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3">{CATEGORY_LABELS[m.category] || m.category}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-500">Operator</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          {m.provider?.business_name}
                          <BadgeCheck className="w-4 h-4 text-[#1F6F43]" />
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-500">Rating</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3">
                        {Number(m.provider?.reviews_count) > 0 ? (
                          <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            {Number(m.provider.avg_rating).toFixed(1)} ({m.provider.reviews_count})
                          </span>
                        ) : (
                          'New'
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-500">Distance</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3">
                        {m.distance_km != null ? `${m.distance_km} km` : m.provider?.district || '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-500">Field Type</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3">{SOIL_BADGE_LABELS[m.soil_type] || 'Wet & Dry'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-500">Rates</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3 font-bold text-[#1F6F43]">
                        {getMachineRateSummary(m).join(' • ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-500">Min Area / Shifting</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3">
                        {m.min_acres || 0} acres / {formatInr(m.transport_charge || 0)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-slate-500">Advance Notice</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3">
                        {m.min_advance_days > 0 ? `${m.min_advance_days} days` : 'Same-day'}
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-emerald-50/50">
                    <td className="py-3 pr-4 font-bold text-[#1B3A2D]">Est. ({acres || 0} acres)</td>
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3 font-black text-[#1F6F43]">
                        {estimateCompareAcreTotal(m)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4" />
                    {compareList.map((m) => (
                      <td key={m.machine_id} className="py-3 px-3">
                        <Link
                          to={`/machinery/${m.machine_id}${bookingQuery ? `?${bookingQuery}` : ''}`}
                          className="inline-block w-full text-center px-3 py-2 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-xs font-bold"
                        >
                          Book Now
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
