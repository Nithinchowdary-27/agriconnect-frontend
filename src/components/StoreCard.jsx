import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Star, Navigation, Clock, PackageCheck } from 'lucide-react';
import { getGoogleMapsUrl } from '../utils/distance';

export default function StoreCard({ store }) {
  const googleMapsUrl = getGoogleMapsUrl(store.lat, store.lng);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-lg hover:text-[#1F6F43] transition-colors">
              <Link to={`/stores/${store.store_id}`}>
                {store.name}
              </Link>
            </h3>
            {store.rating > 0 && (
              <div className="flex items-center gap-1.5 mt-1">
                <div className="flex items-center text-amber-500">
                  <Star className="w-4 h-4 fill-amber-400 stroke-amber-500" />
                  <span className="text-xs font-bold text-slate-800 ml-1">{store.rating}</span>
                </div>
                <span className="text-xs text-slate-400">({store.reviewsCount} reviews)</span>
              </div>
            )}
          </div>

          {store.distance !== null && (
            <span className="bg-emerald-100 text-[#1F6F43] text-xs font-bold px-2.5 py-1 rounded-full shrink-0">
              {store.distance} km away
            </span>
          )}
        </div>

        {/* Address */}
        <div className="flex items-start gap-2 mt-3 text-xs text-slate-600">
          <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{store.address}</span>
        </div>

        {/* Timings */}
        {store.timing && (
          <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{store.timing}</span>
          </div>
        )}

        {/* Product inventory summary badge */}
        {store.totalProducts !== undefined && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-700">
            <PackageCheck className="w-4 h-4 text-emerald-600" />
            <span>
              <strong>{store.totalProducts}</strong> products listed (<strong>{store.inStockCount}</strong> in stock)
            </span>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        <a
          href={`tel:${store.phone}`}
          className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-emerald-600" />
          <span>Call</span>
        </a>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-emerald-50 text-[#1F6F43] hover:bg-emerald-100 text-xs font-bold transition-colors"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Maps</span>
        </a>

        <Link
          to={`/stores/${store.store_id}`}
          className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-[#1F6F43] text-white hover:bg-[#1B3A2D] text-xs font-bold transition-colors shadow-sm"
        >
          <span>View</span>
        </Link>
      </div>
    </div>
  );
}
