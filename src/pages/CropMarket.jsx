import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  TrendingUp,
  Calendar,
  Award,
  Info,
  Navigation,
  Filter,
  BarChart3,
  Table as TableIcon,
  Database,
  RefreshCw,
  Search
} from 'lucide-react';
import * as api from '../services/api';
import PriceChart from '../components/PriceChart';
import Loader from '../components/Loader';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_CROPS = ['Paddy', 'Cotton', 'Maize', 'Chilli', 'Groundnut'];

const CROP_LABELS = {
  paddy: { te: 'వరి (ధాన్యం)', hi: 'धान' },
  'paddy(dhan)(common)': { te: 'వరి (సాధారణ)', hi: 'धान (सामान्य)' },
  cotton: { te: 'పత్తి', hi: 'कपास' },
  maize: { te: 'మొక్కజొన్న', hi: 'मक्का' },
  chilli: { te: 'మిర్చి', hi: 'मिर्च' },
  'dry chillies': { te: 'ఎండు మిర్చి', hi: 'सूखी मिर्च' },
  'red chilli': { te: 'ఎండు మిర్చి', hi: 'लाल मिर्च' },
  'green chilli': { te: 'పచ్చి మిర్చి', hi: 'हरी मिर्च' },
  groundnut: { te: 'వేరుశనగ', hi: 'मूंगफली' },
  turmeric: { te: 'పసుపు', hi: 'हल्दी' },
  tomato: { te: 'టమాటా', hi: 'टमाटर' },
  onion: { te: 'ఉల్లిపాయ', hi: 'प्याज' },
  potato: { te: 'బంగాళాదుంప', hi: 'आलू' },
  brinjal: { te: 'వంకాయ', hi: 'बैंगन' },
  bhindi: { te: 'బెండకాయ', hi: 'भिंडी' },
  cucumber: { te: 'దోసకాయ', hi: 'खीरा' },
  'french beans': { te: 'ఫ్రెంచ్ బీన్స్', hi: 'फ्रेंच बीन्स' },
  'ridge gourd': { te: 'బీరకాయ', hi: 'तोरी' },
  'bitter gourd': { te: 'కాకరకాయ', hi: 'करेला' },
  'bottle gourd': { te: 'సొరకాయ', hi: 'लौकी' },
  watermelon: { te: 'పుచ్చకాయ', hi: 'तरबूज' },
  cabbage: { te: 'క్యాబేజీ', hi: 'पत्ता गोभी' },
  cauliflower: { te: 'కాలీఫ్లవర్', hi: 'फूलगोभी' },
  carrot: { te: 'క్యారెట్', hi: 'गाजर' },
  capsicum: { te: 'క్యాప్సికం', hi: 'शिमला मिर्च' },
  drumstick: { te: 'మునగకాయ', hi: 'सहजन' },
  lemon: { te: 'నిమ్మకాయ', hi: 'नींबू' },
  lime: { te: 'నిమ్మకాయ', hi: 'नींबू' },
  banana: { te: 'అరటి', hi: 'केला' },
  mango: { te: 'మామిడి', hi: 'आम' },
  'red gram': { te: 'కందులు', hi: 'अरहर (तूर)' },
  'bengal gram': { te: 'శనగలు', hi: 'चना' },
  'black gram': { te: 'మినుములు', hi: 'उड़द' },
  'green gram': { te: 'పెసలు', hi: 'मूंग' },
  soybean: { te: 'సోయాబీన్', hi: 'सोयाबीन' },
  castor: { te: 'ఆముదం', hi: 'अरंडी' },
  sunflower: { te: 'పొద్దుతిరుగుడు', hi: 'सूरजमुखी' }
};

const UI_TEXT = {
  en: {
    badge: 'Telangana APMC Mandi Intelligence',
    title: 'Crop Market Dashboard',
    subtitle: 'Daily modal prices per quintal across regulated Telangana agricultural market yards',
    sourcePrefix: 'Source:',
    sourceAgmarknet: 'Agmarknet (data.gov.in)',
    latestDate: 'Latest price date:',
    refresh: 'Refresh',
    useGps: 'Use GPS Distance',
    gpsActive: 'GPS Enabled',
    allDistricts: 'All Districts',
    searchMarket: 'Search market yard or district...',
    clearFilters: 'Clear Filters',
    loading: 'Loading latest mandi prices for',
    highestBanner: 'Highest Return Market',
    sourceLabel: 'Source',
    dateLabel: 'Date',
    topRate: 'Top Rate',
    perQuintal: '/ quintal',
    chartTitle: 'Market Price Comparison',
    chartSub: 'Green bar indicates the highest price among displayed mandis',
    tableTitle: 'Market Price Breakdown',
    mandisCount: 'Mandis',
    colMarket: 'APMC Market',
    colDistrict: 'District',
    colSource: 'Source',
    colPrice: 'Price (per quintal)',
    colDate: 'Date Recorded',
    colDistance: 'Distance',
    colStatus: 'Status',
    bestMarket: 'Best Selling Market',
    regular: 'Regular',
    enableGps: 'Enable GPS',
    emptyTitle: 'No mandi records match your selection',
    emptySub: 'Try clearing the district/search filter or pick another crop.',
    noteTitle: 'Note:',
    noteBody: 'Prices are indicative; verify at the market. Actual rates depend on moisture content, foreign matter, and auction quality grading.',
    toastErr: 'Error loading crop prices',
    gpsDenied: 'Location access not granted'
  },
  te: {
    badge: 'తెలంగాణ APMC మార్కెట్ ధరలు',
    title: 'పంట మార్కెట్ డ్యాష్‌బోర్డ్',
    subtitle: 'తెలంగాణ వ్యవసాయ మార్కెట్ యార్డ్‌ల వారీగా క్వింటాల్‌కు రోజువారీ ధరలు',
    sourcePrefix: 'మూలం:',
    sourceAgmarknet: 'Agmarknet (data.gov.in)',
    latestDate: 'తాజా ధర తేదీ:',
    refresh: 'రిఫ్రెష్',
    useGps: 'GPS దూరం చూడండి',
    gpsActive: 'GPS ఆన్‌లో ఉంది',
    allDistricts: 'అన్ని జిల్లాలు',
    searchMarket: 'మార్కెట్ లేదా జిల్లా పేరు వెతకండి...',
    clearFilters: 'ఫిల్టర్లు క్లియర్',
    loading: 'తాజా మార్కెట్ ధరలు లోడ్ అవుతున్నాయి:',
    highestBanner: 'అత్యధిక ధర లభిస్తున్న మార్కెట్',
    sourceLabel: 'మూలం',
    dateLabel: 'తేదీ',
    topRate: 'గరిష్ట ధర',
    perQuintal: '/ క్వింటాల్',
    chartTitle: 'మార్కెట్ ధరల పోలిక',
    chartSub: 'ఆకుపచ్చ బార్ అత్యధిక ధర ఇస్తున్న మార్కెట్‌ను చూపిస్తుంది',
    tableTitle: 'మార్కెట్ వారీ ధరల వివరాలు',
    mandisCount: 'మార్కెట్లు',
    colMarket: 'APMC మార్కెట్',
    colDistrict: 'జిల్లా',
    colSource: 'మూలం',
    colPrice: 'ధర (క్వింటాల్‌కు)',
    colDate: 'నమోదైన తేదీ',
    colDistance: 'దూరం',
    colStatus: 'స్థితి',
    bestMarket: 'ఉత్తమ మార్కెట్',
    regular: 'సాధారణం',
    enableGps: 'GPS ఆన్ చేయండి',
    emptyTitle: 'ఈ ఫిల్టర్‌కు మార్కెట్ ధరలు లేవు',
    emptySub: 'జిల్లా/సెర్చ్ ఫిల్టర్ క్లియర్ చేసి లేదా వేరే పంట ఎంచుకుని చూడండి.',
    noteTitle: 'గమనిక:',
    noteBody: 'ఈ ధరలు సూచనాత్మకమైనవి మాత్రమే; మార్కెట్‌లో ధృవీకరించుకోండి. తేమ శాతం, నాణ్యత ఆధారంగా అసలు ధర మారవచ్చు.',
    toastErr: 'పంట ధరలు లోడ్ చేయడంలో సమస్య వచ్చింది',
    gpsDenied: 'లొకేషన్ అనుమతి లభించలేదు'
  },
  hi: {
    badge: 'तेलंगाना APMC मंडी भाव',
    title: 'फसल बाजार डैशबोर्ड',
    subtitle: 'तेलंगाना कृषि बाजार यार्डों में प्रति क्विंटल दैनिक मॉडल कीमतें',
    sourcePrefix: 'स्रोत:',
    sourceAgmarknet: 'Agmarknet (data.gov.in)',
    latestDate: 'नवीनतम भाव तिथि:',
    refresh: 'रिफ्रेश',
    useGps: 'GPS दूरी देखें',
    gpsActive: 'GPS चालू',
    allDistricts: 'सभी जिले',
    searchMarket: 'मंडी या जिला खोजें...',
    clearFilters: 'फ़िल्टर हटाएं',
    loading: 'नवीनतम मंडी भाव लोड हो रहे हैं:',
    highestBanner: 'सबसे अधिक भाव वाली मंडी',
    sourceLabel: 'स्रोत',
    dateLabel: 'तिथि',
    topRate: 'उच्चतम भाव',
    perQuintal: '/ क्विंटल',
    chartTitle: 'मंडी भाव तुलना',
    chartSub: 'हरा बार दिखाई गई मंडियों में सबसे अधिक भाव दर्शाता है',
    tableTitle: 'मंडी वार भाव विवरण',
    mandisCount: 'मंडियां',
    colMarket: 'APMC मंडी',
    colDistrict: 'जिला',
    colSource: 'स्रोत',
    colPrice: 'भाव (प्रति क्विंटल)',
    colDate: 'दर्ज तिथि',
    colDistance: 'दूरी',
    colStatus: 'स्थिति',
    bestMarket: 'सर्वोत्तम मंडी',
    regular: 'सामान्य',
    enableGps: 'GPS चालू करें',
    emptyTitle: 'इस चयन के लिए कोई रिकॉर्ड नहीं मिला',
    emptySub: 'फ़िल्टर हटाकर या दूसरी फसल चुनकर फिर देखें।',
    noteTitle: 'नोट:',
    noteBody: 'भाव संकेतात्मक हैं; मंडी में पुष्टि करें। नमी और गुणवत्ता के अनुसार वास्तविक दर अलग हो सकती है।',
    toastErr: 'फसल भाव लोड करने में समस्या आई',
    gpsDenied: 'लोकेशन अनुमति नहीं मिली'
  }
};

function getCropLabel(crop, lang) {
  if (!crop || lang === 'en') return crop;
  const entry = CROP_LABELS[String(crop).trim().toLowerCase()];
  if (entry && entry[lang]) return entry[lang];
  return crop;
}

export default function CropMarket() {
  const { showToast } = useToast();
  const { lang } = useLanguage();
  const t = UI_TEXT[lang] || UI_TEXT.en;

  const [crops, setCrops] = useState(DEFAULT_CROPS);
  const [selectedCrop, setSelectedCrop] = useState('Paddy');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [marketQuery, setMarketQuery] = useState('');

  const [data, setData] = useState({
    prices: [],
    highestPrice: 0,
    lowestPrice: 0,
    lastUpdated: null,
    sources: []
  });
  const [loading, setLoading] = useState(true);
  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);

  useEffect(() => {
    api.getCrops()
      .then((list) => {
        if (Array.isArray(list) && list.length) {
          const live = [...new Set(list.filter(Boolean))];
          setCrops(live);
          setSelectedCrop((p) => (live.includes(p) ? p : live[0]));
        }
      })
      .catch(() => {});
  }, []);

  const requestGps = useCallback((silent = false) => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLat(pos.coords.latitude);
        setUserLng(pos.coords.longitude);
      },
      () => {
        if (!silent) showToast(t.gpsDenied, 'info');
      },
      { timeout: 5000 }
    );
  }, [showToast, t.gpsDenied]);

  useEffect(() => {
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((res) => {
          if (res.state === 'granted') requestGps(true);
        })
        .catch(() => {});
    }
  }, [requestGps]);

  const fetchPrices = useCallback(async () => {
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
      showToast(t.toastErr, 'error');
      setData({ prices: [], highestPrice: 0, lowestPrice: 0, lastUpdated: null, sources: [] });
    } finally {
      setLoading(false);
    }
  }, [selectedCrop, userLat, userLng, showToast, t.toastErr]);

  useEffect(() => {
    fetchPrices();
  }, [fetchPrices]);

  const handleSelectCrop = (crop) => {
    setSelectedCrop(crop);
    setSelectedDistrict('ALL');
    setMarketQuery('');
  };

  const districts = useMemo(() => {
    const unique = [...new Set((data.prices || []).map((p) => p.district).filter(Boolean))];
    return unique.sort((a, b) => a.localeCompare(b));
  }, [data.prices]);

  const filteredPrices = useMemo(() => {
    const q = marketQuery.trim().toLowerCase();
    return (data.prices || []).filter((item) => {
      if (selectedDistrict !== 'ALL' && item.district !== selectedDistrict) return false;
      if (q) {
        const hay = `${item.market || ''} ${item.district || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.prices, selectedDistrict, marketQuery]);

  const displayPrices = useMemo(() => {
    if (!filteredPrices.length) return [];
    const maxPrice = Math.max(...filteredPrices.map((p) => Number(p.price) || 0));
    return filteredPrices.map((p) => ({
      ...p,
      isBestMarket: Number(p.price) === maxPrice
    }));
  }, [filteredPrices]);

  const bestMarket = displayPrices.find((p) => p.isBestMarket) || null;
  const sourceText = useMemo(() => {
    const list = data.sources || [];
    if (list.includes('data.gov.in')) {
      const others = list.filter((s) => s !== 'data.gov.in');
      return others.length ? `${t.sourceAgmarknet}, ${others.join(', ')}` : t.sourceAgmarknet;
    }
    return list.length ? list.join(', ') : t.sourceAgmarknet;
  }, [data.sources, t.sourceAgmarknet]);

  const cropLabel = getCropLabel(selectedCrop, lang);
  const hasActiveFilter = selectedDistrict !== 'ALL' || marketQuery.trim().length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header + Data Source Attribution */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-[#1F6F43] text-xs font-bold uppercase mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{t.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D] tracking-tight">
            {t.title}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-emerald-200 text-slate-700 font-medium shadow-sm">
            <Database className="w-3.5 h-3.5 text-[#1F6F43] shrink-0" />
            <span className="text-slate-500">{t.sourcePrefix}</span>
            <span className="font-bold text-[#1B3A2D]">{sourceText}</span>
          </div>
          {data.lastUpdated && (
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-medium shadow-sm">
              <Calendar className="w-3.5 h-3.5 text-[#1F6F43] shrink-0" />
              <span className="text-slate-500">{t.latestDate}</span>
              <span className="font-bold text-slate-800">{formatDate(data.lastUpdated)}</span>
            </div>
          )}
          <button
            onClick={fetchPrices}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-emerald-50 text-slate-700 font-semibold transition-colors shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refresh}</span>
          </button>
        </div>
      </div>

      {/* Crop Selector Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-sm flex items-center gap-2 overflow-x-auto scrollbar-none">
        {crops.map((crop) => (
          <button
            key={crop}
            onClick={() => handleSelectCrop(crop)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap ${
              selectedCrop === crop
                ? 'bg-[#1F6F43] text-white shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {getCropLabel(crop, lang)}
          </button>
        ))}
      </div>

      {/* District, Mandi Search & GPS Controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={marketQuery}
            onChange={(e) => setMarketQuery(e.target.value)}
            placeholder={t.searchMarket}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-[#1F6F43]"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            aria-label={t.allDistricts}
            className="px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-[#1F6F43]"
          >
            <option value="ALL">{t.allDistricts}</option>
            {districts.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => requestGps(false)}
          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap ${
            userLat !== null
              ? 'bg-emerald-50 border-emerald-200 text-[#1F6F43]'
              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50'
          }`}
        >
          <Navigation className="w-4 h-4" />
          <span>{userLat !== null ? t.gpsActive : t.useGps}</span>
        </button>

        {hasActiveFilter && (
          <button
            onClick={() => {
              setSelectedDistrict('ALL');
              setMarketQuery('');
            }}
            className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-red-600 transition-colors whitespace-nowrap"
          >
            {t.clearFilters}
          </button>
        )}
      </div>

      {loading ? (
        <Loader fullScreen text={`${t.loading} ${cropLabel}...`} />
      ) : displayPrices.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-10 text-center space-y-3">
          <p className="text-base font-bold text-slate-800">{t.emptyTitle}</p>
          <p className="text-sm text-slate-500">{t.emptySub}</p>
          {hasActiveFilter && (
            <button
              onClick={() => {
                setSelectedDistrict('ALL');
                setMarketQuery('');
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-[#1F6F43] text-white text-sm font-semibold hover:bg-[#1B3A2D] transition-colors"
            >
              {t.clearFilters}
            </button>
          )}
        </div>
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
                    {t.highestBanner}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black">
                    {bestMarket.market}
                    {bestMarket.district ? ` (${bestMarket.district})` : ''}
                  </h3>
                  <div className="text-xs text-emerald-100 mt-0.5">
                    {t.sourceLabel}: {bestMarket.variety} • {t.dateLabel}: {formatDate(bestMarket.date)}
                  </div>
                </div>
              </div>

              <div className="bg-white/15 backdrop-blur px-5 py-3 rounded-2xl text-left md:text-right border border-white/20">
                <div className="text-xs text-emerald-200 font-medium">{t.topRate}</div>
                <div className="text-3xl font-black text-white">
                  {formatCurrency(bestMarket.price)}
                  <span className="text-xs font-normal text-emerald-200"> {t.perQuintal}</span>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Recharts Bar Chart */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#1F6F43]" />
                <span>{t.chartTitle} ({cropLabel})</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{t.chartSub}</p>
            </div>
            <PriceChart prices={displayPrices} crop={cropLabel} />
          </div>

          {/* Data Table */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <TableIcon className="w-5 h-5 text-[#1F6F43]" />
                <span>{t.tableTitle}</span>
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                {displayPrices.length} {t.mandisCount}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-5">{t.colMarket}</th>
                    <th className="py-3 px-5">{t.colDistrict}</th>
                    <th className="py-3 px-5">{t.colSource}</th>
                    <th className="py-3 px-5">{t.colPrice}</th>
                    <th className="py-3 px-5">{t.colDate}</th>
                    <th className="py-3 px-5">{t.colDistance}</th>
                    <th className="py-3 px-5 text-right">{t.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayPrices.map((item) => (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        item.isBestMarket ? 'bg-emerald-50/50 font-medium' : ''
                      }`}
                    >
                      <td className="py-4 px-5 font-bold text-slate-800">{item.market}</td>
                      <td className="py-4 px-5 text-slate-600 text-xs">{item.district || '—'}</td>
                      <td className="py-4 px-5 text-slate-600 text-xs">{item.variety || 'Standard'}</td>
                      <td className="py-4 px-5">
                        <span className="text-base font-black text-[#1F6F43]">
                          {formatCurrency(item.price)}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-slate-500 text-xs whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formatDate(item.date)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-slate-600 text-xs whitespace-nowrap">
                        {item.distance !== null ? (
                          <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                            {item.distance} km
                          </span>
                        ) : (
                          <button
                            onClick={() => requestGps(false)}
                            className="text-slate-500 hover:text-[#1F6F43] underline decoration-dotted"
                          >
                            {t.enableGps}
                          </button>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        {item.isBestMarket ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-[#1F6F43]">
                            <Award className="w-3 h-3" />
                            {t.bestMarket}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">{t.regular}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-amber-50/60 border-t border-amber-200/60 text-xs text-amber-800 flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>{t.noteTitle}</strong> {t.noteBody}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
