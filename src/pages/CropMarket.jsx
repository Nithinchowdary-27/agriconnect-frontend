import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  MapPin, 
  Calendar, 
  Award, 
  Info, 
  Navigation, 
  Filter,
  BarChart3,
  Table as TableIcon
} from 'lucide-react';
import * as api from '../services/api';
import PriceChart from '../components/PriceChart';
import Loader from '../components/Loader';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

const DEFAULT_CROPS = ['Paddy', 'Cotton', 'Maize', 'Chilli', 'Groundnut'];

export default function CropMarket() {
  const { showToast } = useToast();

  const [crops, setCrops] = useState(DEFAULT_CROPS);
  const [selectedCrop, setSelectedCrop] = useState('Paddy');

  useEffect(() => {
    api.getCrops().then((list) => {
      if (Array.isArray(list) && list.length) { const live = [...new Set(list.filter(Boolean))]; setCrops(live); setSelectedCrop((p) => (live.includes(p) ? p : live[0])); }
    }).catch(() => {});
  }, []);
  const [data, setData] = useState({ prices: [], highestPrice: 0, lowestPrice: 0 });
  const [loading, setLoading] = useState(true);

  // User location for distance column
  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);

  useEffect(() => {
    // Attempt non-intrusive GPS lookup if farmer already allowed
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLat(pos.coords.latitude);
          setUserLng(pos.coords.longitude);
        },
        () => {},
        { timeout: 3000 }
      );
    }
  }, []);

  useEffect(() => {
    async function fetchPrices() {
      try {
        setLoading(true);
        const res = await api.getCropPrices({
          crop: selectedCrop,
          userLat,
          userLng
        });
        setData(res);
      } catch (err) {
        console.error(err);
        showToast('Error loading crop prices', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchPrices();
  }, [selectedCrop, userLat, userLng, showToast]);

  const bestMarket = data.prices?.find((p) => p.isBestMarket);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#1F6F43] text-xs font-bold uppercase mb-2">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Telangana APMC Mandi Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D] tracking-tight">
          Crop Market Dashboard
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Real-time daily modal prices per quintal across regulated Telangana agricultural market yards
        </p>
      </div>

      {/* Crop Selector Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-sm flex items-center gap-2 overflow-x-auto scrollbar-none">
        {crops.map((crop) => (
          <button
            key={crop}
            onClick={() => setSelectedCrop(crop)}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap flex items-center gap-1.5 ${
              selectedCrop === crop
                ? 'bg-[#1F6F43] text-white shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>{crop}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <Loader fullScreen text={`Loading latest mandi prices for ${selectedCrop}...`} />
      ) : (
        <>
          {/* Best Market Highlight Banner */}
          {bestMarket && (
            <div className="bg-gradient-to-r from-emerald-800 to-[#1F6F43] rounded-3xl p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 text-[#1B3A2D] flex items-center justify-center font-black text-xl shrink-0 shadow">
                  <Award className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Highest Return Market for Farmers
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black">
                    {bestMarket.market}
                  </h3>
                  <div className="text-xs text-emerald-100 mt-0.5">
                    Variety: {bestMarket.variety} • Date: {formatDate(bestMarket.date)}
                  </div>
                </div>
              </div>

              <div className="bg-white/15 backdrop-blur px-5 py-3 rounded-2xl text-left md:text-right border border-white/20">
                <div className="text-xs text-emerald-200 font-medium">Top Rate</div>
                <div className="text-3xl font-black text-white">
                  {formatCurrency(bestMarket.price)}
                  <span className="text-xs font-normal text-emerald-200"> / quintal</span>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Recharts Bar Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#1F6F43]" />
                  <span>Market Price Comparison ({selectedCrop})</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Green bar indicates highest offering price among surveyed mandis
                </p>
              </div>
            </div>

            <PriceChart prices={data.prices} crop={selectedCrop} />
          </div>

          {/* Data Table */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden space-y-2">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <TableIcon className="w-5 h-5 text-[#1F6F43]" />
                <span>Market Price Breakdown</span>
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                {data.prices?.length} Regulated Mandis
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-5">APMC Market</th>
                    <th className="py-3 px-5">Variety</th>
                    <th className="py-3 px-5">Price (per quintal)</th>
                    <th className="py-3 px-5">Date Recorded</th>
                    <th className="py-3 px-5">Distance From Me</th>
                    <th className="py-3 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.prices?.map((item) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        item.isBestMarket ? 'bg-emerald-50/50 font-medium' : ''
                      }`}
                    >
                      <td className="py-4 px-5 font-bold text-slate-800">
                        {item.market}
                      </td>
                      <td className="py-4 px-5 text-slate-600 text-xs">
                        {item.variety || 'Standard Grade'}
                      </td>
                      <td className="py-4 px-5">
                        <span className="text-base font-black text-[#1F6F43]">
                          {formatCurrency(item.price)}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-slate-500 text-xs flex items-center gap-1.5 mt-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatDate(item.date)}</span>
                      </td>
                      <td className="py-4 px-5 text-slate-600 text-xs">
                        {item.distance !== null ? (
                          <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                            {item.distance} km
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Enable GPS</span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right">
                        {item.isBestMarket ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-[#1F6F43]">
                            <Award className="w-3 h-3" />
                            Best Selling Market
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Regular</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Note requirement */}
            <div className="p-4 bg-amber-50/60 border-t border-amber-200/60 text-xs text-amber-800 flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Note:</strong> Prices are indicative; verify with the market. Actual rates depend on moisture content, foreign matter and auction quality grading.
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
