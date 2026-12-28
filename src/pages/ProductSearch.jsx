import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import {
  Search,
  MapPin,
  Navigation,
  ArrowUpDown,
  X,
  Sparkles,
  RotateCcw,
  Camera,
  Upload
} from 'lucide-react';
import * as api from '../services/api';
import { compressImageForScan } from '../utils/imageCompress';
import ProductCard from '../components/ProductCard';
import ScanResultBanner from '../components/ScanResultBanner';
import { ProductSkeleton } from '../components/Loader';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';

const TELANGANA_CITIES = [
  { name: 'Hyderabad (Center)', lat: 17.385, lng: 78.4867 },
  { name: 'Shamshabad', lat: 17.2403, lng: 78.4294 },
  { name: 'Medchal', lat: 17.6297, lng: 78.4814 },
  { name: 'Ghatkesar', lat: 17.4455, lng: 78.6834 },
  { name: 'Shadnagar', lat: 17.0722, lng: 78.2089 },
  { name: 'Sangareddy', lat: 17.619, lng: 78.0817 },
  { name: 'Siddipet / Gajwel', lat: 17.8522, lng: 78.6811 },
  { name: 'Warangal', lat: 17.9689, lng: 79.5941 }
];

const CATEGORIES = ['All', 'Fertilizer', 'Pesticide', 'Seed', 'Farm Essentials'];

export default function ProductSearch() {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'All';

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('distance');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [detectingGps, setDetectingGps] = useState(false);
  const [showManualLocation, setShowManualLocation] = useState(false);

  const [previewUrl, setPreviewUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState('');
  const hasActiveScan = Boolean(previewUrl || scanning || scanResult || scanError);

  const queryRef = useRef(query);
  const cameraInputRef = useRef(null);
  const uploadInputRef = useRef(null);
  const consumedScanFileRef = useRef(null);

  useEffect(() => {
    queryRef.current = query;
  }, [query]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const executeSearch = useCallback(
    async (currentQuery, currentCat, currentSort, lat, lng) => {
      setLoading(true);
      try {
        const data = await api.searchProducts({
          query: currentQuery,
          category: currentCat,
          sortBy: currentSort,
          userLat: lat,
          userLng: lng
        });
        setResults(data);

        if (currentQuery.trim()) {
          try {
            const raw = localStorage.getItem('agri_recent_searches');
            const list = raw ? JSON.parse(raw) : [];
            const updated = [
              currentQuery.trim(),
              ...list.filter((x) => x !== currentQuery.trim())
            ].slice(0, 8);
            localStorage.setItem('agri_recent_searches', JSON.stringify(updated));
          } catch (_e) {
            // ignore storage quota issues
          }
        }
      } catch (err) {
        console.error('Search error:', err);
        showToast('Error searching products. Please try again.', 'error');
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    executeSearch(queryRef.current, category, sortBy, userLat, userLng);
  }, [category, sortBy, userLat, userLng, executeSearch]);

  const applyDetectedQuery = useCallback(
    (term) => {
      const clean = String(term || '').trim();
      if (!clean) return;
      queryRef.current = clean;
      setQuery(clean);
      setSearchParams({ q: clean, category: 'All' });
      if (category !== 'All') {
        setCategory('All');
      } else {
        executeSearch(clean, 'All', sortBy, userLat, userLng);
      }
    },
    [category, sortBy, userLat, userLng, setSearchParams, executeSearch]
  );

  const runImageScan = useCallback(
    async (rawFile) => {
      if (!rawFile) return;
      const nextPreview = URL.createObjectURL(rawFile);
      setPreviewUrl(nextPreview);
      setScanning(true);
      setScanResult(null);
      setScanError('');

      try {
        const compressed = await compressImageForScan(rawFile);
        const identification = await api.identifyProductImage(compressed);
        if (!identification?.suggested_query) {
          throw new Error('Could not identify a product name from this photo.');
        }
        setScanResult(identification);
        applyDetectedQuery(identification.suggested_query);
        showToast(`Detected: ${identification.suggested_query}`, 'success');
      } catch (err) {
        const status = err?.status || err?.response?.status;
        const msg =
          status === 503
            ? t('search.scanNotConfigured')
            : err?.message || 'Could not read product label. Try a clearer photo.';
        setScanError(msg);
        showToast(msg, 'error');
      } finally {
        setScanning(false);
      }
    },
    [applyDetectedQuery, showToast, t]
  );

  useEffect(() => {
    const incomingFile = location.state?.scanFile;
    if (incomingFile && incomingFile !== consumedScanFileRef.current) {
      consumedScanFileRef.current = incomingFile;
      runImageScan(incomingFile);
    }
  }, [location.state, runImageScan]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      runImageScan(file);
    }
  };

  const handleClearScan = () => {
    setPreviewUrl('');
    setScanResult(null);
    setScanError('');
    setScanning(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    queryRef.current = query;
    setSearchParams({ q: query, category });
    executeSearch(query, category, sortBy, userLat, userLng);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      setShowManualLocation(true);
      return;
    }

    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;
        setUserLat(lat);
        setUserLng(lng);
        setLocationName('Current GPS Location');
        setDetectingGps(false);
        showToast('GPS Location acquired successfully!', 'success');
      },
      () => {
        setDetectingGps(false);
        setShowManualLocation(true);
        showToast(
          'Location permission denied or unavailable. Choose a city below.',
          'info'
        );
      },
      { timeout: 7000 }
    );
  };

  const handleSelectCity = (city) => {
    setUserLat(city.lat);
    setUserLng(city.lng);
    setLocationName(city.name);
    setShowManualLocation(false);
    showToast(`Location set to ${city.name}`, 'success');
  };

  const handleClearLocation = () => {
    setUserLat(null);
    setUserLng(null);
    setLocationName('');
    showToast('Location filter cleared', 'info');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D] tracking-tight">
          {t('search.title')}
        </h1>
        <p className="text-sm text-slate-500 mt-1">{t('search.subtitle')}</p>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search.inputPlaceholder')}
              className="w-full pl-10 pr-10 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:border-[#1F6F43] text-sm font-medium text-slate-800"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  queryRef.current = '';
                  setQuery('');
                  setSearchParams({ category });
                  executeSearch('', category, sortBy, userLat, userLng);
                }}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="px-6 py-3 bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-sm font-bold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>

        {/* Hidden file inputs stay mounted for both toolbar and banner buttons */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleFileChange}
        />
        <input
          ref={uploadInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {!hasActiveScan && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-colors"
            >
              <Camera className="w-4 h-4 text-amber-600" />
              <span>{t('search.takePhoto')}</span>
            </button>
            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-bold transition-colors"
            >
              <Upload className="w-4 h-4 text-[#1F6F43]" />
              <span>{t('search.uploadPhoto')}</span>
            </button>
            <span className="text-[11px] text-slate-500">{t('search.scanHint')}</span>
          </div>
        )}

        <ScanResultBanner
          previewUrl={previewUrl}
          scanning={scanning}
          scanResult={scanResult}
          scanError={scanError}
          activeQuery={query}
          onSelectQuery={applyDetectedQuery}
          onRetake={() => cameraInputRef.current?.click()}
          onUpload={() => uploadInputRef.current?.click()}
          onClear={handleClearScan}
          t={t}
        />

        {/* Location Bar & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {!userLat ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  disabled={detectingGps}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-[#1F6F43] font-bold border border-emerald-200 hover:bg-emerald-100 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                  <span>
                    {detectingGps ? t('search.locating') : t('search.useLocation')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowManualLocation(!showManualLocation)}
                  className="text-slate-500 hover:text-slate-700 font-semibold underline underline-offset-2"
                >
                  Choose City Manually
                </button>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-100 text-[#1F6F43] font-bold">
                <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                <span>Near: {locationName}</span>
                <button
                  type="button"
                  onClick={handleClearLocation}
                  className="hover:text-red-600 p-0.5 rounded transition-colors"
                  title="Clear location"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-semibold flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              {t('search.sortBy')}:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="py-1.5 px-3 rounded-xl border border-slate-200 bg-white font-semibold text-slate-800 focus:outline-none focus:border-[#1F6F43]"
            >
              <option value="distance">{t('search.sortDistance')}</option>
              <option value="price_low">{t('search.sortPriceLow')}</option>
              <option value="price_high">{t('search.sortPriceHigh')}</option>
              <option value="stock">{t('search.sortStock')}</option>
            </select>
          </div>
        </div>

        {showManualLocation && !userLat && (
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs animate-fade-in">
            <div className="font-bold text-slate-700 mb-2">
              Select your nearest Telangana hub:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TELANGANA_CITIES.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => handleSelectCity(c)}
                  className="px-2.5 py-1 bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 rounded-lg text-xs font-medium transition-colors"
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setSearchParams({ q: query, category: cat });
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                category === cat
                  ? 'bg-[#1F6F43] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat === 'All' ? t('search.allCategories') : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-600 px-1">
        <div>
          Showing <strong>{results.length}</strong> {t('search.resultsFound')}
          {category !== 'All' && ` in ${category}`}
        </div>
        <div className="text-amber-700 font-bold bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/80 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Stores with lowest prices highlighted</span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <ProductSkeleton key={n} />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((item) => (
            <ProductCard key={item.inventory_id} item={item} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-lg mx-auto shadow-sm space-y-4">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto">
            <Search className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">{t('search.noResults')}</h3>
            <p className="text-xs text-slate-500 mt-1">
              {scanResult ? t('search.scanEmptyHint') : t('search.noResultsDesc')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              queryRef.current = '';
              setQuery('');
              setCategory('All');
              handleClearScan();
              setSearchParams({});
              executeSearch('', 'All', sortBy, userLat, userLng);
            }}
            className="px-5 py-2.5 rounded-xl bg-emerald-50 text-[#1F6F43] font-bold text-xs hover:bg-emerald-100 transition-colors inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Search & Filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
