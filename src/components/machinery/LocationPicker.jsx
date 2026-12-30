import React, { useState } from 'react';
import { Crosshair, MapPin, ExternalLink, CheckCircle2, AlertCircle } from 'lucide-react';
import { TELANGANA_DISTRICTS, parseLatLngFromInput } from '../../utils/location';
import { buildGoogleMapsUrl } from '../../utils/machineryConstants';

export default function LocationPicker({
  lat,
  lng,
  district = '',
  address = '',
  onChange,
  label = 'Field / Location Pin',
  showDistrict = true,
  showAddress = false,
  required = false
}) {
  const [mapsInput, setMapsInput] = useState('');
  const [locating, setLocating] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const hasCoords =
    lat !== '' &&
    lat !== null &&
    lat !== undefined &&
    lng !== '' &&
    lng !== null &&
    lng !== undefined &&
    Number.isFinite(Number(lat)) &&
    Number.isFinite(Number(lng));

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setFeedback({ type: 'error', text: 'GPS is not supported in this browser.' });
      return;
    }
    setLocating(true);
    setFeedback(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Math.round(pos.coords.latitude * 1000000) / 1000000;
        const nextLng = Math.round(pos.coords.longitude * 1000000) / 1000000;
        onChange({ lat: nextLat, lng: nextLng, district, address });
        setFeedback({ type: 'success', text: `GPS captured: ${nextLat}, ${nextLng}` });
        setLocating(false);
      },
      (err) => {
        setFeedback({
          type: 'error',
          text:
            err.code === 1
              ? 'Location permission denied. Paste a Google Maps link or coordinates below.'
              : 'Could not read GPS location. Try pasting coordinates or choosing district.'
        });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const handleParseMapsInput = (value) => {
    setMapsInput(value);
    if (!value.trim()) {
      setFeedback(null);
      return;
    }
    if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(value)) {
      setFeedback({
        type: 'error',
        text: 'Short Maps links cannot be expanded in browser. Open the link and copy full URL or lat, lng.'
      });
      return;
    }
    const parsed = parseLatLngFromInput(value);
    if (parsed) {
      onChange({ lat: parsed.lat, lng: parsed.lng, district, address });
      setFeedback({
        type: 'success',
        text: `Location pin set: ${parsed.lat}, ${parsed.lng}`
      });
    } else {
      setFeedback({
        type: 'error',
        text: 'Paste format like "17.3724, 78.5209" or a full Google Maps URL.'
      });
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#1F6F43]" />
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <button
          type="button"
          onClick={handleUseGps}
          disabled={locating}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1F6F43] text-white text-xs font-bold hover:bg-[#1B3A2D] disabled:opacity-60 transition-colors"
        >
          <Crosshair className="w-3.5 h-3.5" />
          {locating ? 'Getting GPS...' : 'Use My GPS'}
        </button>
      </div>

      {showDistrict && (
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">District</label>
          <select
            value={district}
            onChange={(e) => onChange({ lat, lng, district: e.target.value, address })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30 focus:border-[#1F6F43]"
          >
            <option value="">All Telangana Districts</option>
            {TELANGANA_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      )}

      {showAddress && (
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Village / Landmark / Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => onChange({ lat, lng, district, address: e.target.value })}
            placeholder="e.g., Near Hanuman Temple, Ibrahimpatnam road"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30 focus:border-[#1F6F43]"
          />
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">
          Or paste Google Maps URL / coordinates
        </label>
        <input
          type="text"
          value={mapsInput}
          onChange={(e) => handleParseMapsInput(e.target.value)}
          placeholder="17.1856, 78.6478 or full Google Maps link"
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1F6F43]/30 focus:border-[#1F6F43]"
        />
      </div>

      {hasCoords && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
          <span className="font-semibold">
            Pin: {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}
          </span>
          <a
            href={buildGoogleMapsUrl(lat, lng)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-[#1F6F43] hover:underline"
          >
            Preview Map <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-start gap-1.5 text-xs font-medium ${
            feedback.type === 'success' ? 'text-emerald-700' : 'text-red-600'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          ) : (
            <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}
