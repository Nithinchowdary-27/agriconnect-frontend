import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  MapPin, 
  Phone, 
  Navigation, 
  Clock, 
  Star, 
  ArrowLeft, 
  Store, 
  ShieldCheck, 
  Package, 
  Tag
} from 'lucide-react';
import * as api from '../services/api';
import StockBadge from '../components/StockBadge';
import MapView from '../components/MapView';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/formatters';
import { getGoogleMapsUrl } from '../utils/distance';
import { useToast } from '../context/ToastContext';

export default function StoreDetails() {
  const { storeId } = useParams();
  const { showToast } = useToast();

  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    async function fetchStore() {
      try {
        setLoading(true);
        const data = await api.getStoreById(storeId);
        setStore(data);
      } catch (err) {
        console.error(err);
        showToast('Store not found', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchStore();
  }, [storeId, showToast]);

  if (loading) {
    return <Loader fullScreen text="Loading store details and inventory..." />;
  }

  if (!store) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Store Not Found</h2>
        <p className="text-slate-500 text-sm">The requested agricultural store could not be located.</p>
        <Link
          to="/stores"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1F6F43] text-white text-xs font-bold rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Nearby Stores</span>
        </Link>
      </div>
    );
  }

  const googleMapsUrl = getGoogleMapsUrl(store.lat, store.lng);

  // Group inventory categories
  const categories = ['All', ...new Set((store.inventory || []).map((i) => i.product.category))];

  const filteredInventory = (store.inventory || []).filter((inv) => {
    if (activeCategory === 'All') return true;
    return inv.product.category === activeCategory;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/stores"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1F6F43] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Stores</span>
        </Link>
      </div>

      {/* Store Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-100 text-[#1F6F43] font-bold text-xs px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Agro Dealer</span>
              </span>
              {store.status === 'approved' && (
                <span className="bg-slate-100 text-slate-700 font-bold text-xs px-2 py-0.5 rounded-full">
                  Govt Licensed
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {store.name}
            </h1>

            <div className="flex items-start gap-2 text-sm text-slate-600 max-w-xl">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{store.address}</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
              {store.timing && (
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{store.timing}</span>
                </div>
              )}
              {store.rating > 0 && (
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-amber-400 stroke-amber-500" />
                  <span>{store.rating} ({store.reviewsCount} verified reviews)</span>
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 justify-center shrink-0">
            <a
              href={`tel:${store.phone}`}
              className="py-3 px-5 rounded-xl border border-slate-200 text-slate-800 hover:bg-slate-50 font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-2xs"
            >
              <Phone className="w-4 h-4 text-emerald-600" />
              <span>Call Store ({store.phone})</span>
            </a>

            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-5 rounded-xl bg-[#1F6F43] text-white hover:bg-[#1B3A2D] font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions (Google Maps)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Grid: Inventory List & Mini Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Available Products Table / List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Available In-Stock Inventory
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Real-time stock reported by this distributor
              </p>
            </div>

            {/* Category filter pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    activeCategory === cat
                      ? 'bg-[#1F6F43] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
            {filteredInventory.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No items listed under {activeCategory}.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredInventory.map((item) => (
                  <div
                    key={item.product_id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      {item.product.image ? (
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0 border border-slate-200"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <Package className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <div className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 uppercase mb-1">
                          {item.product.category}
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">
                          {item.product.name}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {item.product.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-2 sm:pt-0">
                      <div className="text-left sm:text-right">
                        <div className="text-lg font-black text-[#1F6F43]">
                          {formatCurrency(item.price)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          per {item.product.unit || 'unit'}
                        </div>
                      </div>
                      <StockBadge stock={item.stock} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mini Map & Quick Contact */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Store Location Map</span>
            </h3>

            {/* Mini Map */}
            <MapView
              stores={[store]}
              center={[store.lat, store.lng]}
              zoom={13}
              height="280px"
            />

            <div className="pt-2">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-xs font-bold rounded-xl text-center transition-colors flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Open in Google Maps Navigation</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
