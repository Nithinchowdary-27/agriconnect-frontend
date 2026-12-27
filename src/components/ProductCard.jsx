import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation, Store, Check, Tag } from 'lucide-react';
import StockBadge from './StockBadge';
import { formatCurrency } from '../utils/formatters';
import { getGoogleMapsUrl } from '../utils/distance';

export default function ProductCard({ item }) {
  const googleMapsUrl = getGoogleMapsUrl(item.store_lat, item.store_lng);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden relative group">
      {/* Lowest price highlight ribbon */}
      {item.isLowestPrice && (
        <div className="absolute top-3 left-3 z-10 bg-amber-500 text-white text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow flex items-center gap-1">
          <Tag className="w-3 h-3" />
          <span>Lowest Price</span>
        </div>
      )}

      {/* Product Image & category */}
      <div className="relative h-44 bg-slate-100 overflow-hidden">
        <img
          src={item.product_image}
          alt={item.product_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute bottom-2 left-2 bg-slate-900/75 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-0.5 rounded-md">
          {item.category}
        </div>
      </div>

      {/* Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-slate-800 text-base leading-snug group-hover:text-[#1F6F43] transition-colors">
            {item.product_name}
          </h3>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">
            {item.product_desc}
          </p>
        </div>

        {/* Price & Stock */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between">
          <div>
            <div className="text-2xl font-black text-[#1F6F43]">
              {formatCurrency(item.price)}
            </div>
            <div className="text-[11px] text-slate-500">per {item.unit}</div>
          </div>
          <StockBadge stock={item.stock} />
        </div>

        {/* Store Info */}
        <div className="mt-3.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
            <Store className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span className="truncate">{item.store_name}</span>
          </div>

          <div className="flex items-center justify-between text-slate-500 mt-1.5">
            <span className="flex items-center gap-1 truncate max-w-[65%]">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate">{item.store_address}</span>
            </span>

            {item.distance !== null && (
              <span className="bg-emerald-100/80 text-[#1F6F43] font-bold px-1.5 py-0.5 rounded text-[11px] shrink-0">
                {item.distance} km
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            to={`/stores/${item.store_id}`}
            className="w-full py-2.5 px-2 bg-emerald-50 text-[#1F6F43] hover:bg-emerald-100 text-xs font-bold rounded-xl text-center transition-colors flex items-center justify-center gap-1"
          >
            <Store className="w-3.5 h-3.5" />
            <span>View Store</span>
          </Link>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-2 bg-[#1F6F43] text-white hover:bg-[#1B3A2D] text-xs font-bold rounded-xl text-center transition-colors flex items-center justify-center gap-1 shadow-sm"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Directions</span>
          </a>
        </div>
      </div>
    </div>
  );
}
