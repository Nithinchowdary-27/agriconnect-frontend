import axios from 'axios';

export const USE_MOCK = false;

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://agriconnect-backend-1syp.vercel.app/api'
).replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT access token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('agri_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Extract readable backend error message & auto-refresh expired access tokens once
apiClient.interceptors.response.use(
  (response) => response,
  async (err) => {
    const originalRequest = err.config || {};
    const status = err.response?.status;
    const reqUrl = originalRequest.url || '';
    const isAuthEndpoint =
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/register') ||
      reqUrl.includes('/auth/refresh');

    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      const refreshToken = localStorage.getItem('agri_refresh_token');
      if (refreshToken) {
        originalRequest._retry = true;
        try {
          const refreshRes = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken
          });
          const payload = refreshRes.data?.data || {};
          if (payload.access_token) {
            localStorage.setItem('agri_token', payload.access_token);
            if (payload.refresh_token) {
              localStorage.setItem('agri_refresh_token', payload.refresh_token);
            }
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${payload.access_token}`;
            return apiClient(originalRequest);
          }
        } catch (_refreshErr) {
          localStorage.removeItem('agri_token');
          localStorage.removeItem('agri_refresh_token');
          localStorage.removeItem('agri_user');
        }
      }
    }

    const data = err.response?.data;
    const detailsArr = Array.isArray(data?.errors)
      ? data.errors
      : Array.isArray(data?.details)
      ? data.details
      : Array.isArray(data?.error?.details)
      ? data.error.details
      : null;
    const detailMsg = detailsArr?.length
      ? detailsArr.map((d) => d.message || d).join(', ')
      : '';
    const message =
      detailMsg ||
      data?.message ||
      (typeof data?.error === 'string' ? data.error : data?.error?.message) ||
      err.message ||
      'Request failed';

    const wrapped = new Error(message);
    wrapped.status = status;
    wrapped.response = err.response;
    return Promise.reject(wrapped);
  }
);

/* =========================================================================
   ADAPTERS (Express/Supabase <-> Frontend UI shapes)
   ========================================================================= */

const CATEGORY_TO_DISPLAY = {
  fertilizer: 'Fertilizer',
  pesticide: 'Pesticide',
  seed: 'Seed',
  farm_essential: 'Farm Essentials'
};

const CATEGORY_TO_BACKEND = {
  Fertilizer: 'fertilizer',
  fertilizer: 'fertilizer',
  Pesticide: 'pesticide',
  pesticide: 'pesticide',
  Seed: 'seed',
  seed: 'seed',
  'Farm Essentials': 'farm_essential',
  'Farm Essential': 'farm_essential',
  farm_essential: 'farm_essential'
};

const CATEGORY_COLORS = {
  fertilizer: ['#1F6F43', '#34D399', 'FERTILIZER'],
  pesticide: ['#9A3412', '#FB923C', 'PESTICIDE'],
  seed: ['#3F6212', '#A3E635', 'SEED'],
  farm_essential: ['#075985', '#38BDF8', 'FARM ESSENTIAL']
};

function toDisplayCategory(cat) {
  return CATEGORY_TO_DISPLAY[cat] || cat || 'General';
}

function toBackendCategory(cat) {
  if (!cat || cat === 'All') return undefined;
  return CATEGORY_TO_BACKEND[cat] || cat.toLowerCase();
}

function getCategoryImage(cat) {
  const key = toBackendCategory(cat) || 'fertilizer';
  const [c1, c2, label] = CATEGORY_COLORS[key] || ['#1F6F43', '#6EE7B7', 'AGRI INPUT'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="400" height="240" fill="url(#g)"/><circle cx="200" cy="100" r="34" fill="rgba(255,255,255,0.22)"/><text x="200" y="109" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" fill="#ffffff">*</text><text x="200" y="172" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="2" fill="#ffffff">${label}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function normalizeStore(s) {
  if (!s) return null;
  return {
    ...s,
    lat: s.latitude ?? s.lat,
    lng: s.longitude ?? s.lng,
    phone: s.contact_phone ?? s.phone,
    status: s.approval_status || (s.is_approved ? 'approved' : 'pending'),
    distance:
      s.distance_km !== undefined && s.distance_km !== null
        ? Number(Number(s.distance_km).toFixed(1))
        : null,
    rating: s.rating || 0,
    reviewsCount: s.reviewsCount || 0
  };
}

function normalizeProduct(p) {
  if (!p) return null;
  return {
    ...p,
    category: toDisplayCategory(p.category),
    image: getCategoryImage(p.category)
  };
}

function cleanPhoneNumber(phone) {
  const raw = String(phone || '').trim();
  const hasPlus = raw.startsWith('+');
  const digits = raw.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

const inventoryIdMap = new Map();

function rememberInventoryId(storeId, productId, inventoryId) {
  if (storeId && productId && inventoryId) {
    inventoryIdMap.set(`${storeId}:${productId}`, inventoryId);
  }
}

function markLowestPrices(results) {
  const minByProduct = {};
  for (const r of results) {
    if (minByProduct[r.product_id] === undefined || r.price < minByProduct[r.product_id]) {
      minByProduct[r.product_id] = r.price;
    }
  }
  return results.map((r) => ({
    ...r,
    isLowestPrice: r.price === minByProduct[r.product_id]
  }));
}

function sortSearchResults(results, sortBy) {
  const copy = [...results];
  copy.sort((a, b) => {
    if (sortBy === 'price_low') return a.price - b.price;
    if (sortBy === 'price_high') return b.price - a.price;
    if (sortBy === 'stock') return b.stock - a.stock;
    if (a.distance === null) return 1;
    if (b.distance === null) return -1;
    return a.distance - b.distance;
  });
  return copy;
}

/* =========================================================================
   AUTH SERVICES
   ========================================================================= */

function normalizeClientPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return cleanPhoneNumber(raw);
}

export async function login({ identifier, email, phone, password }) {
  const rawValue = String(identifier ?? email ?? phone ?? '').trim();
  const payload = rawValue.includes('@')
    ? { identifier: rawValue, email: rawValue, password }
    : { identifier: normalizeClientPhone(rawValue), password };
  const response = await apiClient.post('/auth/login', payload);
  const data = response.data?.data || {};
  if (data.refresh_token) {
    localStorage.setItem('agri_refresh_token', data.refresh_token);
  }
  return {
    token: data.access_token,
    refresh_token: data.refresh_token,
    user: data.user
  };
}

export async function register(userData) {
  const cleanPhone = normalizeClientPhone(userData.phone);
  const cleanEmail = String(userData.email || '').trim();
  const payload = {
    name: String(userData.name || '').trim(),
    phone: cleanPhone,
    password: userData.password,
    role: ['store_owner', 'machine_owner'].includes(userData.role) ? userData.role : 'farmer'
  };
  if (cleanEmail) {
    payload.email = cleanEmail;
  }

  await apiClient.post('/auth/register', payload);

  // Backend register returns { user } only, so auto-login to obtain JWT tokens
  const auth = await login({
    identifier: cleanEmail || cleanPhone,
    password: userData.password
  });

  if (userData.role === 'store_owner' && userData.storeName && auth.token) {
    try {
      const cleanAddress = String(userData.address || '').trim();
      const cleanDistrict = String(userData.district || '').trim();
      const cleanPin = String(userData.pincode || '').replace(/\D/g, '').slice(0, 6);
      const parsedLat = Number(userData.lat);
      const parsedLng = Number(userData.lng);
      const hasCoords =
        userData.lat !== '' &&
        userData.lat !== null &&
        userData.lat !== undefined &&
        userData.lng !== '' &&
        userData.lng !== null &&
        userData.lng !== undefined &&
        Number.isFinite(parsedLat) &&
        Number.isFinite(parsedLng);

      if (cleanAddress.length < 5 || !cleanDistrict || cleanPin.length !== 6) {
        throw new Error('Store address, district, and 6-digit pincode are required.');
      }

      const storePayload = {
        name: String(userData.storeName).trim(),
        address: cleanAddress,
        district: cleanDistrict,
        state: String(userData.state || 'Telangana').trim(),
        pincode: cleanPin,
        contact_phone: cleanPhone
      };
      if (hasCoords) {
        storePayload.latitude = parsedLat;
        storePayload.longitude = parsedLng;
      }

      const storeRes = await apiClient.post(
        '/stores',
        storePayload,
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );
      const createdStore = storeRes.data?.data?.store;
      if (createdStore?.store_id) {
        auth.user = { ...auth.user, store_id: createdStore.store_id };
      }
    } catch (storeErr) {
      console.warn('Account created, but initial store submission failed:', storeErr.message);
    }
  }

  if (userData.role === 'machine_owner' && userData.businessName && auth.token) {
    try {
      const cleanAddress = String(userData.address || '').trim();
      const cleanDistrict = String(userData.district || '').trim();
      const cleanPin = String(userData.pincode || '').replace(/\D/g, '').slice(0, 6);
      const parsedLat = Number(userData.lat);
      const parsedLng = Number(userData.lng);
      const parsedRadius = Number(userData.serviceRadiusKm || 30);
      const rawEmergency = userData.emergencyPhone ? cleanPhoneNumber(userData.emergencyPhone) : '';
      const validEmergency = /^\+?[0-9]{10,15}$/.test(rawEmergency) ? rawEmergency : null;

      if (
        cleanAddress.length < 5 ||
        !cleanDistrict ||
        cleanPin.length !== 6 ||
        !Number.isFinite(parsedLat) ||
        !Number.isFinite(parsedLng)
      ) {
        throw new Error('Business address, district, 6-digit pincode, and GPS coordinates are required.');
      }

      const profileRes = await apiClient.post(
        '/owner/machinery-profile',
        {
          business_name: String(userData.businessName).trim(),
          address: cleanAddress,
          district: cleanDistrict,
          state: String(userData.state || 'Telangana').trim(),
          pincode: cleanPin,
          latitude: parsedLat,
          longitude: parsedLng,
          service_radius_km: Number.isFinite(parsedRadius)
            ? Math.min(200, Math.max(5, Math.round(parsedRadius)))
            : 30,
          service_areas:
            Array.isArray(userData.serviceAreas) && userData.serviceAreas.length > 0
              ? userData.serviceAreas
              : [cleanDistrict],
          contact_phone: cleanPhone,
          emergency_phone: validEmergency
        },
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );
      const createdProfile = profileRes.data?.data?.profile;
      if (createdProfile?.provider_id) {
        auth.user = { ...auth.user, provider_id: createdProfile.provider_id };
      }
    } catch (profileErr) {
      console.warn('Account created, but initial machinery profile failed:', profileErr.message);
      auth.profileSetupWarning = profileErr.message;
    }
  }

  return auth;
}

export async function getCurrentUser() {
  const token = localStorage.getItem('agri_token');
  if (!token) return null;
  const response = await apiClient.get('/auth/me');
  return response.data?.data?.user || null;
}

/* =========================================================================
   PRODUCT & STORE SEARCH SERVICES
   ========================================================================= */

export async function searchProducts({
  query = '',
  category = 'All',
  userLat = null,
  userLng = null,
  sortBy = 'distance'
}) {
  const lat = userLat !== null ? Number(userLat) : 17.385;
  const lng = userLng !== null ? Number(userLng) : 78.4867;
  const backendCategory = toBackendCategory(category);
  const q = String(query || '').trim();

  // Backend /search/products requires non-empty q; fallback to nearby store catalogs when browsing all
  if (!q) {
    const stores = await getNearbyStores({
      userLat: lat,
      userLng: lng,
      radiusKm: 500,
      category: backendCategory
    });
    const detailsList = await Promise.all(
      stores.map((s) =>
        getStoreById(s.store_id)
          .then((detail) => ({ detail, distance: s.distance }))
          .catch(() => null)
      )
    );

    const flat = [];
    for (const entry of detailsList) {
      if (!entry) continue;
      const { detail, distance } = entry;
      for (const inv of detail.inventory || []) {
        const prodBackendCat = toBackendCategory(inv.product?.category);
        if (backendCategory && prodBackendCat !== backendCategory) continue;
        flat.push({
          inventory_id: inv.inventory_id || `${detail.store_id}-${inv.product_id}`,
          product_id: inv.product_id,
          product_name: inv.product?.name || 'Product',
          category: toDisplayCategory(inv.product?.category),
          product_desc: inv.product?.description || '',
          product_image: getCategoryImage(inv.product?.category),
          unit: inv.product?.unit || 'unit',
          store_id: detail.store_id,
          store_name: detail.name,
          store_address: [detail.address, detail.district].filter(Boolean).join(', '),
          store_phone: detail.phone,
          store_lat: detail.lat,
          store_lng: detail.lng,
          rating: detail.rating || 0,
          price: Number(inv.price),
          stock: Number(inv.stock),
          distance,
          isLowestPrice: false
        });
      }
    }

    return sortSearchResults(markLowestPrices(flat), sortBy);
  }

  const backendSort =
    sortBy === 'price_low' || sortBy === 'price_high'
      ? 'price'
      : sortBy === 'stock'
      ? 'stock'
      : 'distance';

  const response = await apiClient.get('/search/products', {
    params: {
      q,
      lat,
      lng,
      radius_km: 500,
      sort: backendSort,
      in_stock_only: false
    }
  });

  const rawResults = response.data?.data?.results || [];
  let mapped = rawResults.map((row) => ({
    inventory_id: `${row.store.store_id}-${row.product.product_id}`,
    product_id: row.product.product_id,
    product_name: row.product.name,
    category: toDisplayCategory(row.product.category),
    product_desc: row.product.description || '',
    product_image: getCategoryImage(row.product.category),
    unit: row.product.unit,
    store_id: row.store.store_id,
    store_name: row.store.name,
    store_address: [row.store.address, row.store.district].filter(Boolean).join(', '),
    store_phone: row.store.contact_phone,
    store_lat: row.store.latitude,
    store_lng: row.store.longitude,
    rating: 0,
    price: Number(row.price),
    stock: Number(row.stock),
    distance:
      row.distance_km !== undefined && row.distance_km !== null
        ? Number(Number(row.distance_km).toFixed(1))
        : null,
    isLowestPrice: false
  }));

  if (backendCategory) {
    mapped = mapped.filter((item) => toBackendCategory(item.category) === backendCategory);
  }

  return sortSearchResults(markLowestPrices(mapped), sortBy);
}

export async function getAllProducts() {
  const response = await apiClient.get('/products', {
    params: { page: 1, per_page: 100 }
  });
  const products = response.data?.data?.products || [];
  return products.map(normalizeProduct);
}

/* =========================================================================
   STORES & NEARBY SERVICES
   ========================================================================= */

export async function getNearbyStores({
  userLat = 17.385,
  userLng = 78.4867,
  radiusKm = 500,
  category
}) {
  const clampedRadius = Math.min(500, Math.max(1, Number(radiusKm) || 500));
  const params = {
    lat: userLat !== null ? Number(userLat) : 17.385,
    lng: userLng !== null ? Number(userLng) : 78.4867,
    radius_km: clampedRadius
  };
  const backendCat = toBackendCategory(category);
  if (backendCat) params.category = backendCat;

  const response = await apiClient.get('/stores/nearby', { params });
  const stores = response.data?.data?.stores || [];
  return stores.map(normalizeStore);
}

export async function getMyStores() {
  const response = await apiClient.get('/stores/mine');
  const stores = response.data?.data?.stores || [];
  return stores.map(normalizeStore);
}

export async function getStoreById(storeId) {
  const response = await apiClient.get(`/stores/${storeId}`);
  const data = response.data?.data || {};
  const store = normalizeStore(data.store || data);
  const inventory = (data.inventory || []).map((inv) => {
    rememberInventoryId(storeId, inv.product_id, inv.inventory_id);
    return {
      ...inv,
      price: Number(inv.price),
      stock: Number(inv.stock),
      product: normalizeProduct(inv.product) || {
        name: 'Unknown Product',
        category: 'General',
        unit: 'unit',
        image: getCategoryImage('fertilizer')
      }
    };
  });

  return {
    ...store,
    inventory
  };
}

export async function updateStoreProfile(storeId, profileData) {
  const payload = {};
  if (profileData.name !== undefined) payload.name = String(profileData.name).trim();
  if (profileData.address !== undefined) payload.address = String(profileData.address).trim();
  if (profileData.district !== undefined) payload.district = String(profileData.district).trim();
  if (profileData.state !== undefined) payload.state = String(profileData.state).trim();
  if (profileData.pincode !== undefined) {
    payload.pincode = String(profileData.pincode).replace(/\D/g, '').slice(0, 6);
  }
  if (profileData.contact_phone || profileData.phone) {
    payload.contact_phone = cleanPhoneNumber(profileData.contact_phone || profileData.phone);
  }
  const rawLat = profileData.latitude ?? profileData.lat;
  if (rawLat !== undefined && rawLat !== null && rawLat !== '' && Number.isFinite(Number(rawLat))) {
    payload.latitude = Number(rawLat);
  }
  const rawLng = profileData.longitude ?? profileData.lng;
  if (rawLng !== undefined && rawLng !== null && rawLng !== '' && Number.isFinite(Number(rawLng))) {
    payload.longitude = Number(rawLng);
  }

  const response = await apiClient.put(`/stores/${storeId}`, payload);
  return normalizeStore(response.data?.data?.store);
}

/* =========================================================================
   CROP MARKET SERVICES
   ========================================================================= */

export async function getMarkets() {
  const response = await apiClient.get('/markets');
  return response.data?.data?.markets || [];
}

export async function getCrops() {
  const response = await apiClient.get('/crops');
  return response.data?.data?.crops || [];
}

export async function getCropPrices({ crop = 'Paddy', userLat = null, userLng = null }) {
  try {
    const params = { crop };
    if (userLat !== null && userLng !== null) {
      params.lat = Number(userLat);
      params.lng = Number(userLng);
    }
    const response = await apiClient.get('/crop-prices/compare', { params });
    const d = response.data?.data || {};
    const highestPrice = Number(d.highest_price) || 0;
    const lowestPrice = Number(d.lowest_price) || 0;
    const prices = (d.markets || []).map((m) => ({
      id: `${m.market_id}-${m.price_date}`,
      market_id: m.market_id,
      crop: d.crop || crop,
      market: m.market_name,
      district: m.district,
      state: m.state,
      price: Number(m.price_per_quintal),
      date: m.price_date,
      source: m.source || '',
      variety: m.source === 'data.gov.in' ? 'Live Govt (data.gov.in)' : m.source === 'manual' ? 'Manual Entry' : m.source || 'Standard',
      distance:
        m.distance_km !== undefined && m.distance_km !== null
          ? Number(Number(m.distance_km).toFixed(1))
          : null,
      isBestMarket: Number(m.price_per_quintal) === highestPrice
    }));

    return {
      crop: d.crop || crop,
      prices,
      highestPrice,
      lowestPrice,
      averagePrice: Number(d.average_price) || 0,
      marketsCount: prices.length,
      lastUpdated: [...new Set(prices.map((p) => p.date).filter(Boolean))].sort().pop() || null,
      sources: [...new Set(prices.map((p) => p.source).filter(Boolean))]
    };
  } catch (err) {
    if (err.status === 404) {
      return {
        crop,
        prices: [],
        highestPrice: 0,
        lowestPrice: 0,
        averagePrice: 0,
        marketsCount: 0,
        lastUpdated: null,
        sources: []
      };
    }
    throw err;
  }
}

export async function getCropPriceRecords({ crop, page = 1, per_page = 50 } = {}) {
  const params = { page, per_page };
  if (crop) params.crop = crop;
  const response = await apiClient.get('/crop-prices', { params });
  const records = response.data?.data?.prices || [];
  const prices = records.map((rec) => ({
    id: rec.price_id,
    price_id: rec.price_id,
    market_id: rec.market_id,
    crop: rec.crop,
    market: rec.market?.name || 'Market Yard',
    district: rec.market?.district || '',
    price: Number(rec.price_per_quintal),
    date: rec.price_date,
    variety: rec.source === 'data.gov.in' ? 'Live Govt (data.gov.in)' : rec.source === 'manual' ? 'Manual Entry' : rec.source || 'manual'
  }));
  return { prices, meta: response.data?.meta };
}

export async function addCropPrice(cropData) {
  const rawSource = String(cropData.source || cropData.variety || 'manual').trim();
  const payload = {
    crop: cropData.crop,
    market_id: cropData.market_id,
    price_per_quintal: Number(cropData.price_per_quintal ?? cropData.price),
    price_date:
      cropData.price_date || cropData.date || new Date().toISOString().split('T')[0],
    source: rawSource.length >= 2 ? rawSource.slice(0, 50) : 'manual'
  };
  const response = await apiClient.post('/admin/crop-prices', payload);
  return response.data?.data?.crop_price;
}

export async function updateCropPrice(id, cropData) {
  const payload = {};
  if (cropData.crop !== undefined) payload.crop = cropData.crop;
  if (cropData.market_id !== undefined) payload.market_id = cropData.market_id;
  if (cropData.price_per_quintal !== undefined || cropData.price !== undefined) {
    payload.price_per_quintal = Number(cropData.price_per_quintal ?? cropData.price);
  }
  if (cropData.price_date !== undefined || cropData.date !== undefined) {
    payload.price_date = cropData.price_date || cropData.date;
  }
  if (cropData.source !== undefined) payload.source = cropData.source;

  const response = await apiClient.put(`/admin/crop-prices/${id}`, payload);
  return response.data?.data?.crop_price;
}

export async function deleteCropPrice(id) {
  await apiClient.delete(`/admin/crop-prices/${id}`);
  return { success: true };
}

/* =========================================================================
   STORE OWNER INVENTORY SERVICES
   ========================================================================= */

export async function getInventory(storeId) {
  const response = await apiClient.get('/inventory/mine');
  const rows = response.data?.data?.inventory || [];
  const filtered = storeId ? rows.filter((inv) => inv.store_id === storeId) : rows;
  return filtered.map((inv) => {
    rememberInventoryId(inv.store_id, inv.product_id, inv.inventory_id);
    return {
      ...inv,
      price: Number(inv.price),
      stock: Number(inv.stock),
      product_name: inv.product?.name || 'Unnamed',
      category: toDisplayCategory(inv.product?.category),
      unit: inv.product?.unit || 'unit',
      image: getCategoryImage(inv.product?.category)
    };
  });
}

async function resolveInventoryId(storeId, productOrInvId) {
  const mapped = inventoryIdMap.get(`${storeId}:${productOrInvId}`);
  if (mapped) return mapped;
  const rows = await getInventory(storeId);
  const directMatch = rows.find((r) => r.inventory_id === productOrInvId);
  if (directMatch) return directMatch.inventory_id;
  const productMatch = rows.find((r) => r.product_id === productOrInvId);
  if (productMatch) return productMatch.inventory_id;
  return productOrInvId;
}

export async function addInventoryItem(storeId, itemData) {
  const payload = {
    product_id: itemData.product_id,
    price: Number(itemData.price),
    stock: Number(itemData.stock)
  };
  if (storeId) payload.store_id = storeId;
  const response = await apiClient.post('/inventory', payload);
  const created = response.data?.data?.inventory;
  if (created?.inventory_id) {
    rememberInventoryId(created.store_id, created.product_id, created.inventory_id);
  }
  return created || { success: true };
}

export async function updateInventoryItem(storeId, productOrInvId, itemData) {
  const inventoryId = await resolveInventoryId(storeId, productOrInvId);
  const response = await apiClient.put(`/inventory/${inventoryId}`, {
    price: Number(itemData.price),
    stock: Number(itemData.stock)
  });
  return response.data?.data?.inventory;
}

export async function deleteInventoryItem(storeId, productOrInvId) {
  const inventoryId = await resolveInventoryId(storeId, productOrInvId);
  await apiClient.delete(`/inventory/${inventoryId}`);
  inventoryIdMap.delete(`${storeId}:${productOrInvId}`);
  return { success: true };
}

/* =========================================================================
   ADMIN SERVICES
   ========================================================================= */

export async function getAdminStats() {
  const [statsRes, cropCountRes] = await Promise.all([
    apiClient.get('/admin/stats'),
    apiClient.get('/crop-prices', { params: { page: 1, per_page: 1 } }).catch(() => null)
  ]);
  const d = statsRes.data?.data || {};
  return {
    ...d,
    totalUsers: d.total_users ?? 0,
    totalStores: d.total_stores ?? 0,
    approvedStores: d.approved_stores ?? 0,
    pendingStores: d.pending_stores ?? 0,
    totalProducts: d.total_products ?? 0,
    totalMarkets: d.total_markets ?? 0,
    totalCropPrices: cropCountRes?.data?.meta?.total ?? d.total_markets ?? 0,
    totalInventoryRecords: d.total_inventory_records ?? 0
  };
}

export async function getStoresForAdmin() {
  const response = await apiClient.get('/admin/stores');
  const stores = response.data?.data?.stores || [];
  return stores.map(normalizeStore);
}

export async function approveStore(storeId) {
  const response = await apiClient.put(`/admin/stores/${storeId}/approve`);
  return normalizeStore(response.data?.data?.store);
}

export async function rejectStore(storeId, reason = 'Rejected by administrator') {
  const response = await apiClient.put(`/admin/stores/${storeId}/reject`, { reason });
  return normalizeStore(response.data?.data?.store);
}

export async function getUsersForAdmin({ search = '' } = {}) {
  const response = await apiClient.get('/admin/users', {
    params: { page: 1, per_page: 100 }
  });
  const users = response.data?.data?.users || [];
  const s = String(search || '').toLowerCase().trim();
  if (!s) return users;
  return users.filter(
    (u) =>
      (u.name || '').toLowerCase().includes(s) ||
      (u.email || '').toLowerCase().includes(s) ||
      (u.phone || '').includes(s) ||
      (u.role || '').toLowerCase().includes(s)
  );
}

export async function deleteUser(userId) {
  await apiClient.delete(`/admin/users/${userId}`);
  return { success: true };
}

export async function syncCropPrices({
  state = 'Telangana',
  commodity,
  limit = 200,
  auto_create_markets = false
} = {}) {
  const payload = { state, limit, auto_create_markets };
  if (commodity) payload.commodity = commodity;
  const response = await apiClient.post('/admin/crop-prices/sync', payload);
  return response.data?.data || {};
}


export async function identifyProductImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  const response = await apiClient.post('/products/identify-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 25000
  });
  return response.data?.data?.identification;
}


export async function createProduct({ name, category, unit, description = '' }) {
  const response = await apiClient.post('/products', {
    name: String(name || '').trim(),
    category: toBackendCategory(category) || category,
    unit: String(unit || '').trim(),
    description: String(description || '').trim()
  });
  const data = response.data?.data || {};
  return {
    product: normalizeProduct(data.product),
    created: Boolean(data.created)
  };
}
