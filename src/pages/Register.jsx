import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Sprout, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  Store, 
  MapPin, 
  Navigation, 
  CheckCircle2,
  Tractor
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TELANGANA_DISTRICTS, parseLatLngFromInput } from '../utils/location';

export default function Register() {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const initialRole = ['store_owner', 'machine_owner'].includes(roleParam) ? roleParam : 'farmer';

  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Store Owner / Machine Owner specific fields
  const [storeName, setStoreName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [serviceRadiusKm, setServiceRadiusKm] = useState('30');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [pincode, setPincode] = useState('');
  const [mapsInput, setMapsInput] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [detectingLocation, setDetectingLocation] = useState(false);

  const handleMapsInputChange = (val) => {
    setMapsInput(val);
    const parsed = parseLatLngFromInput(val);
    if (parsed) {
      setLat(String(parsed.lat));
      setLng(String(parsed.lng));
    }
  };

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleDetectCoordinates = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }

    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(String(Math.round(pos.coords.latitude * 1000000) / 1000000));
        setLng(String(Math.round(pos.coords.longitude * 1000000) / 1000000));
        setMapsInput('');
        setDetectingLocation(false);
        showToast('Store coordinates detected via GPS!', 'success');
      },
      (err) => {
        setDetectingLocation(false);
        showToast('Could not fetch GPS. Please verify coordinates manually.', 'info');
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be 8+ characters with uppercase, lowercase, and a number.');
      return;
    }

    if (role === 'store_owner') {
      const cleanPin = pincode.replace(/\D/g, '');
      const latNum = Number(lat);
      const lngNum = Number(lng);
      if (!storeName.trim() || storeName.trim().length < 2) {
        setError('Please provide a valid store name.');
        return;
      }
      if (!address.trim() || address.trim().length < 5) {
        setError('Please provide the full physical store address.');
        return;
      }
      if (!district.trim()) {
        setError('Please select the store district.');
        return;
      }
      if (!/^[0-9]{6}$/.test(cleanPin)) {
        setError('Please enter a valid 6-digit pincode.');
        return;
      }
      if (
        lat === '' ||
        lng === '' ||
        !Number.isFinite(latNum) ||
        !Number.isFinite(lngNum) ||
        latNum < -90 ||
        latNum > 90 ||
        lngNum < -180 ||
        lngNum > 180
      ) {
        setError('Please enter exact Google Maps coordinates for the store (use GPS only when physically at the store).');
        return;
      }
    }

    if (role === 'machine_owner') {
      const cleanPin = pincode.replace(/\D/g, '');
      const latNum = Number(lat);
      const lngNum = Number(lng);
      const radiusNum = Number(serviceRadiusKm);
      if (!businessName.trim() || businessName.trim().length < 2) {
        setError('Please enter your machinery business / operator name.');
        return;
      }
      if (!address.trim() || address.trim().length < 5) {
        setError('Please provide your village / base parking address.');
        return;
      }
      if (!district.trim()) {
        setError('Please select your base district.');
        return;
      }
      if (!/^[0-9]{6}$/.test(cleanPin)) {
        setError('Please enter a valid 6-digit pincode.');
        return;
      }
      if (!Number.isFinite(radiusNum) || radiusNum < 5 || radiusNum > 200) {
        setError('Service radius must be between 5 km and 200 km.');
        return;
      }
      if (
        lat === '' ||
        lng === '' ||
        !Number.isFinite(latNum) ||
        !Number.isFinite(lngNum) ||
        latNum < -90 ||
        latNum > 90 ||
        lngNum < -180 ||
        lngNum > 180
      ) {
        setError('Please set your base GPS location or paste Google Maps coordinates.');
        return;
      }
    }

    try {
      setSubmitting(true);
      const user = await register({
        name,
        email,
        phone,
        password,
        role,
        storeName: storeName.trim(),
        businessName: businessName.trim(),
        serviceRadiusKm: Number(serviceRadiusKm) || 30,
        emergencyPhone: emergencyPhone.trim() || null,
        address: address.trim(),
        district: district.trim(),
        state: 'Telangana',
        pincode: pincode.replace(/\D/g, '').slice(0, 6),
        lat: Number(lat),
        lng: Number(lng)
      });

      showToast(`Account created successfully! Welcome, ${user.name}`, 'success');

      if (user.role === 'store_owner') {
        navigate('/owner-dashboard');
      } else if (user.role === 'machine_owner') {
        navigate('/machine-owner/dashboard');
      } else {
        navigate('/home');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200/90 shadow-xl p-8 sm:p-10 space-y-6">
        <div className="text-center">
          <div className="w-14 h-14 bg-gradient-to-tr from-[#1B3A2D] to-[#1F6F43] rounded-2xl flex items-center justify-center text-white mx-auto shadow-md mb-3">
            <Sprout className="w-8 h-8 text-emerald-300" />
          </div>
          <h2 className="text-2xl font-black text-[#1B3A2D] tracking-tight">
            Create an AgriConnect Account
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Connect directly with verified agro suppliers and farmers
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Select Account Role
          </label>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => setRole('farmer')}
              className={`py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                role === 'farmer'
                  ? 'bg-white text-[#1F6F43] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Farmer (రైతు)</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('store_owner')}
              className={`py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                role === 'store_owner'
                  ? 'bg-white text-[#1F6F43] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="w-4 h-4 shrink-0" />
              <span className="truncate">Store</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('machine_owner')}
              className={`py-2.5 px-1 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1 ${
                role === 'machine_owner'
                  ? 'bg-white text-[#1F6F43] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tractor className="w-4 h-4 shrink-0" />
              <span className="truncate">Machine</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm text-slate-800"
              />
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* Store Owner specific fields */}
          {role === 'machine_owner' && (
            <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-3">
              <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Tractor className="w-4 h-4 text-[#1F6F43]" />
                <span>Machine Owner / CHC Profile</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Business / Operator Name *
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Sri Laxmi Paddy Harvesters"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Base Address / Village *
                </label>
                <textarea
                  required
                  rows="2"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Landmark, Village / Mandal"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    District *
                  </label>
                  <select
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                  >
                    <option value="">Select District</option>
                    {TELANGANA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="501510"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Service Radius (km) *
                  </label>
                  <input
                    type="number"
                    required
                    min={5}
                    max={200}
                    value={serviceRadiusKm}
                    onChange={(e) => setServiceRadiusKm(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Emergency Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    placeholder="Alternate mobile"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#1F6F43]" />
                    Base GPS Coordinates *
                  </label>
                  <button
                    type="button"
                    onClick={handleDetectCoordinates}
                    disabled={detectingLocation}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1F6F43] text-white text-[10px] font-bold hover:bg-[#1B3A2D] disabled:opacity-60"
                  >
                    <Navigation className="w-3 h-3" />
                    {detectingLocation ? 'Detecting...' : 'Use GPS'}
                  </button>
                </div>
                <input
                  type="text"
                  value={mapsInput}
                  onChange={(e) => handleMapsInputChange(e.target.value)}
                  placeholder="Paste Google Maps link or lat, lng (e.g. 17.1856, 78.6478)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                />
                {lat && lng && (
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Set: {lat}, {lng}</span>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-600">
                After signup, you can add machines, photos, and upload ID/RC proof from your dashboard. Admin verification makes your listings visible to farmers.
              </p>
            </div>
          )}

          {role === 'store_owner' && (
            <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-3">
              <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Store className="w-4 h-4 text-[#1F6F43]" />
                <span>Store Profile Information</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Store / Agency Name
                </label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="e.g. Telangana Kisan Agro Agencies"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Physical Address *
                </label>
                <textarea
                  required
                  rows="2"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Shop No, Landmark, Village / Town"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    District *
                  </label>
                  <select
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                  >
                    <option value="">-- Select District --</option>
                    {TELANGANA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pincode *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="e.g. 501510"
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-xs text-slate-800 bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Paste Google Maps Coordinates or Full Link (auto-fills Lat/Lng)
                </label>
                <input
                  type="text"
                  value={mapsInput}
                  onChange={(e) => handleMapsInputChange(e.target.value)}
                  placeholder="e.g. 17.372420, 78.520912 or google.com/maps link"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#1F6F43]"
                />
                {mapsInput.trim() && !parseLatLngFromInput(mapsInput) && (
                  <p className="text-[10px] text-amber-700 mt-1">
                    Paste exact "lat, lng" or a full google.com/maps URL (right-click the shop pin on Google Maps).
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Latitude *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="e.g. 17.37242"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 mb-1">Longitude *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="e.g. 78.52091"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
              <p className="text-[10px] text-slate-500">
                Use GPS button below only when you are physically at the store.
              </p>

              <button
                type="button"
                onClick={handleDetectCoordinates}
                disabled={detectingLocation}
                className="w-full py-2 bg-white border border-emerald-300 text-[#1F6F43] rounded-xl text-xs font-bold hover:bg-emerald-100/50 transition-colors flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{detectingLocation ? 'Detecting Store GPS...' : 'Auto-Detect Store Coordinates via GPS'}</span>
              </button>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Password (Min 6 characters)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a strong password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm text-slate-800"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#1F6F43] hover:bg-[#1B3A2D] text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 mt-4"
          >
            <span>{submitting ? 'Registering...' : 'Create Account'}</span>
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#1F6F43] hover:underline">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
}
