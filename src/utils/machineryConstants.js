export const MACHINERY_CATEGORIES = [
  { value: 'paddy_harvester', label: 'Paddy Harvester', short: 'Paddy Harvester' },
  { value: 'combine_harvester', label: 'Combine Harvester', short: 'Combine' },
  { value: 'tractor', label: 'Tractor', short: 'Tractor' },
  { value: 'rotavator', label: 'Rotavator', short: 'Rotavator' },
  { value: 'ploughing_machine', label: 'Ploughing Machine', short: 'Ploughing' },
  { value: 'seeder', label: 'Seeder', short: 'Seeder' },
  { value: 'transplanter', label: 'Transplanter', short: 'Transplanter' },
  { value: 'drone_sprayer', label: 'Drone Sprayer', short: 'Drone' },
  { value: 'other', label: 'Other Machinery', short: 'Other' }
];

export const CATEGORY_LABELS = Object.fromEntries(
  MACHINERY_CATEGORIES.map((c) => [c.value, c.label])
);

export const COMMON_CROPS = [
  'Paddy',
  'Cotton',
  'Maize',
  'Chilli',
  'Wheat',
  'Turmeric',
  'Soybean',
  'Red Gram',
  'Groundnut',
  'Sugarcane',
  'Vegetables'
];

export const SOIL_TYPES = [
  { value: 'both', label: 'Wet & Dry Fields' },
  { value: 'wet', label: 'Wet / Muddy Fields (Chain)' },
  { value: 'dry', label: 'Dry Fields (Tyre)' }
];

export const SOIL_BADGE_LABELS = {
  both: 'Wet & Dry',
  wet: 'Wet / Chain',
  dry: 'Dry / Tyre'
};

export const PRICING_UNIT_LABELS = {
  per_acre: 'Per Acre',
  per_hour: 'Per Hour',
  per_day: 'Per Day'
};

export const BOOKING_TIME_SLOTS = [
  { id: 'morning', label: 'Morning (6 AM - 12 PM)', startTime: '06:00', endTime: '12:00' },
  { id: 'afternoon', label: 'Afternoon (12 PM - 6 PM)', startTime: '12:00', endTime: '18:00' },
  { id: 'fullday', label: 'Full Day (6 AM - 6 PM)', startTime: '06:00', endTime: '18:00' }
];

export const BOOKING_STATUS_META = {
  pending: { label: 'Pending Approval', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  accepted: { label: 'Accepted', bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
  on_the_way: { label: 'On the Way', bg: 'bg-indigo-50', text: 'text-indigo-800', border: 'border-indigo-200' },
  work_started: { label: 'Work Started', bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' },
  completed: { label: 'Completed', bg: 'bg-green-100', text: 'text-green-900', border: 'border-green-300' },
  rejected: { label: 'Rejected', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  cancelled: { label: 'Cancelled', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' }
};

export const PROVIDER_STATUS_META = {
  pending: { label: 'Pending Verification', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  approved: { label: 'Verified Owner', bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' },
  rejected: { label: 'Rejected', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  suspended: { label: 'Suspended', bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' }
};

export function getTodayIstDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

export function addDaysToIsoDate(isoDate, days) {
  const [y, m, d] = String(isoDate).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + Number(days || 0)));
  return dt.toISOString().slice(0, 10);
}

/**
 * Builds an ISO-8601 timestamp anchored to IST (+05:30).
 * Ensures multi-day bookings advance end date cleanly when end <= start.
 */
export function buildIstSlotIso(startDateStr, startTimeStr, endDateStr, endTimeStr) {
  const startIso = `${startDateStr}T${startTimeStr}:00+05:30`;
  const effectiveEndDate = endDateStr || startDateStr;
  let endIso = `${effectiveEndDate}T${endTimeStr}:00+05:30`;
  if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
    endIso = `${addDaysToIsoDate(effectiveEndDate, 1)}T${endTimeStr}:00+05:30`;
  }
  return { startIso, endIso };
}

export function formatIstDateTime(iso) {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

export function formatIstDate(iso) {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatInr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
}

export function normalizeDialPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return digits;
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

export function buildTelUrl(phone) {
  const digits = normalizeDialPhone(phone);
  return digits ? `tel:+91${digits}` : '';
}

export function buildWhatsAppUrl(phone, message = '') {
  const digits = normalizeDialPhone(phone);
  if (!digits) return '';
  const textParam = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/91${digits}${textParam}`;
}

export function buildGoogleMapsUrl(lat, lng) {
  if (lat == null || lng == null) return '';
  return `https://www.google.com/maps?q=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function getPrimaryMachineImage(machine) {
  const imgs = Array.isArray(machine?.images) ? machine.images : [];
  if (imgs.length === 0) return null;
  const primary = imgs.find((i) => i.is_primary) || imgs[0];
  return primary?.public_url || null;
}

export function getMachineRateSummary(machine) {
  const parts = [];
  if (machine?.price_per_acre != null) parts.push(`${formatInr(machine.price_per_acre)}/acre`);
  if (machine?.price_per_hour != null) parts.push(`${formatInr(machine.price_per_hour)}/hr`);
  if (machine?.price_per_day != null) parts.push(`${formatInr(machine.price_per_day)}/day`);
  return parts;
}
