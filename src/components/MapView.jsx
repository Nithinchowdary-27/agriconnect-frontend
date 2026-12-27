import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { Navigation, Phone } from 'lucide-react';
import { getGoogleMapsUrl } from '../utils/distance';

// Fix Leaflet's default icon paths in bundler environments
delete L.Icon.Default.prototype._getIconUrl;

const greenStoreIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const blueUserIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Helper component to center map on coordinates change
function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], 11);
    }
  }, [lat, lng, map]);
  return null;
}

export default function MapView({
  stores = [],
  userLocation = null,
  center = [17.3850, 78.4867],
  zoom = 10,
  height = '500px'
}) {
  const initialCenter = userLocation
    ? [userLocation.lat, userLocation.lng]
    : center;

  return (
    <div className="w-full rounded-2xl overflow-hidden shadow-sm border border-slate-200 z-10" style={{ height }}>
      <MapContainer
        center={initialCenter}
        zoom={zoom}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {userLocation && (
          <>
            <RecenterMap lat={userLocation.lat} lng={userLocation.lng} />
            <Marker position={[userLocation.lat, userLocation.lng]} icon={blueUserIcon}>
              <Popup>
                <div className="text-center font-bold text-xs p-1">
                  <div className="text-blue-600">Your Current Location</div>
                  <div className="text-slate-500 font-normal mt-0.5">
                    {userLocation.name || 'GPS Coordinates'}
                  </div>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {stores.map((store) => (
          <Marker
            key={store.store_id}
            position={[store.lat, store.lng]}
            icon={greenStoreIcon}
          >
            <Popup>
              <div className="p-1 max-w-[220px]">
                <h4 className="font-bold text-slate-800 text-sm">{store.name}</h4>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{store.address}</p>

                {store.phone && (
                  <div className="flex items-center gap-1 mt-2 text-xs text-slate-700">
                    <Phone className="w-3 h-3 text-emerald-600" />
                    <span>{store.phone}</span>
                  </div>
                )}

                <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                  <Link
                    to={`/stores/${store.store_id}`}
                    className="text-xs font-bold text-[#1F6F43] hover:underline"
                  >
                    View Details
                  </Link>

                  <a
                    href={getGoogleMapsUrl(store.lat, store.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#1F6F43] text-white px-2 py-1 rounded"
                  >
                    <Navigation className="w-2.5 h-2.5" />
                    Directions
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
