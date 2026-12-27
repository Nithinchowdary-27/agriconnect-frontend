import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  List, 
  Map as MapIcon, 
  Navigation, 
  Store, 
  Phone, 
  Sparkles,
  SlidersHorizontal 
} from 'lucide-react';
import * as api from '../services/api';
import MapView from '../components/MapView';
import StoreCard from '../components/StoreCard';
import Loader from '../components/Loader';
import { useToast } from '../context/ToastContext';

export default function NearbyMap() {
  const { showToast } = useToast();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  // User location
  const [userLocation, setUserLocation] = useState({
    lat: 17.3850,
    lng: 78.4867,
    name: 'Hyderabad (Default)'
  });
  const [detectingGps, setDetectingGps] = useState(false);

  // Mobile toggle: 'map' or 'list'
  const [viewMode, setViewMode] = useState('map');

  useEffect(() => {
    async function fetchStores() {
      try {
        setLoading(true);
        const data = await api.getNearbyStores({
          userLat: userLocation.lat,
          userLng: userLocation.lng
        });
        setStores(data);
      } catch (err) {
        console.error(err);
        showToast('Error loading nearby stores', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchStores();
  }, [userLocation, showToast]);

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }

    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;
        setUserLocation({
          lat,
          lng,
          name: 'My GPS Location'
        });
        setDetectingGps(false);
        showToast('Updated stores based on your live GPS!', 'success');
      },
      (err) => {
        setDetectingGps(false);
        showToast('Could not access live GPS. Using Telangana hub coordinates.', 'info');
      },
      { timeout: 7000 }
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Title & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D] tracking-tight">
            Nearby Agricultural Stores
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse verified fertilizer, seed and agro-equipment dealers on Leaflet OpenStreetMap
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Geolocation Button */}
          <button
            onClick={handleDetectGPS}
            disabled={detectingGps}
            className="px-3.5 py-2 bg-white border border-emerald-300 text-[#1F6F43] rounded-xl text-xs font-bold hover:bg-emerald-50 transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span>{detectingGps ? 'Detecting GPS...' : 'Update With My GPS'}</span>
          </button>

          {/* Mobile Map / List Toggle */}
          <div className="sm:hidden flex bg-slate-200 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('map')}
              className={`p-2 rounded-lg text-xs font-bold flex items-center gap-1 ${
                viewMode === 'map' ? 'bg-white text-[#1F6F43] shadow' : 'text-slate-600'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg text-xs font-bold flex items-center gap-1 ${
                viewMode === 'list' ? 'bg-white text-[#1F6F43] shadow' : 'text-slate-600'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <Loader fullScreen text="Loading stores on map..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Map Section */}
          <div
            className={`lg:col-span-7 bg-white p-3 rounded-3xl border border-slate-200/90 shadow-sm ${
              viewMode === 'list' ? 'hidden sm:block' : 'block'
            }`}
          >
            <div className="mb-2 px-2 flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                Showing {stores.length} approved stores in Telangana
              </span>
              <span className="flex items-center gap-1 text-[#1F6F43] font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                OpenStreetMap Live
              </span>
            </div>

            <MapView
              stores={stores}
              userLocation={userLocation}
              height="580px"
              zoom={10}
            />
          </div>

          {/* Stores List Section */}
          <div
            className={`lg:col-span-5 space-y-4 max-h-[630px] overflow-y-auto pr-1 ${
              viewMode === 'map' ? 'hidden sm:block' : 'block'
            }`}
          >
            <div className="sticky top-0 bg-[#F7FAF7] pb-2 z-10 flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Sorted by Nearest Distance</span>
              <span className="text-[#1F6F43]">{stores.length} Stores Available</span>
            </div>

            {stores.map((store) => (
              <StoreCard key={store.store_id} store={store} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
