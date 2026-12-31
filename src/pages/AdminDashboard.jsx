import React, { useState, useEffect } from 'react';
import AdminMachineryPanel from '../components/machinery/AdminMachineryPanel';
import { 
  ShieldCheck, 
  Users, 
  Store, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search, 
  TrendingUp, 
  Plus, 
  Trash2, 
  Edit3, 
  Package, 
  FileCheck2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import * as api from '../services/api';
import Loader from '../components/Loader';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function AdminDashboard() {
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Crop Price Management State
  const [cropList, setCropList] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState('Paddy');
  const [markets, setMarkets] = useState([]);
  const [showAddCropModal, setShowAddCropModal] = useState(false);
  const [newCropMarket, setNewCropMarket] = useState('');
  const [newCropPrice, setNewCropPrice] = useState('');
  const [newCropVariety, setNewCropVariety] = useState('');
  const [syncingPrices, setSyncingPrices] = useState(false);
  const DEFAULT_CROPS = ['Paddy', 'Cotton', 'Maize', 'Chilli', 'Groundnut'];
  const CROP_LABELS = { Paddy: 'Paddy (వరి)', Cotton: 'Cotton (పత్తి)', Maize: 'Maize (మొక్కజొన్న)', Chilli: 'Chilli (మిర్చి)', Groundnut: 'Groundnut (వేరుశనగ)' };
  const [availableCrops, setAvailableCrops] = useState(DEFAULT_CROPS);
  const loadAvailableCrops = () => api.getCrops().then((list) => { if (Array.isArray(list) && list.length) setAvailableCrops([...new Set([...DEFAULT_CROPS, ...list.filter(Boolean)])]); }).catch(() => {});
  useEffect(() => { loadAvailableCrops(); }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsData, storesData, usersData, cropData, marketsData] = await Promise.all([
        api.getAdminStats(),
        api.getStoresForAdmin(),
        api.getUsersForAdmin({ search: userSearch }),
        api.getCropPriceRecords({ crop: selectedCrop }),
        api.getMarkets()
      ]);

      setStats(statsData);
      setStores(storesData);
      setUsers(usersData);
      setCropList(cropData.prices || []);
      setMarkets(marketsData);
      if (!newCropMarket && marketsData.length > 0) {
        setNewCropMarket(marketsData[0].market_id);
      }
    } catch (err) {
      console.error(err);
      showToast('Error loading admin portal data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [selectedCrop]);

  const handleApproveStore = async (storeId, storeName) => {
    try {
      await api.approveStore(storeId);
      showToast(`Store "${storeName}" has been approved!`, 'success');
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Error approving store', 'error');
    }
  };

  const handleRejectStore = async (storeId, storeName) => {
    if (!window.confirm(`Are you sure you want to reject registration for "${storeName}"?`)) return;
    try {
      await api.rejectStore(storeId);
      showToast(`Store "${storeName}" was rejected`, 'info');
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Error rejecting store', 'error');
    }
  };

  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to remove user "${name}"?`)) return;
    try {
      await api.deleteUser(userId);
      showToast(`User "${name}" removed`, 'info');
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Error deleting user', 'error');
    }
  };

  const handleAddCropPrice = async (e) => {
    e.preventDefault();
    if (!newCropMarket || !newCropPrice) {
      showToast('Please provide market name and price', 'error');
      return;
    }

    try {
      const marketObj = markets.find((m) => m.market_id === newCropMarket);
      await api.addCropPrice({
        crop: selectedCrop,
        market_id: newCropMarket,
        price_per_quintal: Number(newCropPrice),
        source: newCropVariety || 'manual',
        price_date: new Date().toISOString().split('T')[0]
      });
      showToast(`New ${selectedCrop} rate added for ${marketObj?.name || 'market'}`, 'success');
      setShowAddCropModal(false);
      setNewCropMarket('');
      setNewCropPrice('');
      setNewCropVariety('');
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Error adding crop price', 'error');
    }
  };

  const handleDeleteCropPrice = async (id, market) => {
    if (!window.confirm(`Delete price entry for ${market}?`)) return;
    try {
      await api.deleteCropPrice(id);
      showToast('Crop price entry deleted', 'info');
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Error deleting entry', 'error');
    }
  };

  const handleSyncLivePrices = async () => {
    try {
      setSyncingPrices(true);
      const res = await api.syncCropPrices({ state: 'Telangana', limit: 200 });
      const upserted = res.upserted_count ?? 0;
      const fetched = res.fetched_count ?? 0;
      const unmatched = res.skipped_unmatched_count ?? 0;
      const msg = upserted > 0
        ? `Synced ${upserted} live prices (${unmatched} unmatched markets)`
        : `Fetched ${fetched} records, 0 matched (${unmatched} unmatched markets)`;
      showToast(msg, upserted > 0 ? 'success' : 'info');
      loadAvailableCrops();
      fetchAdminData();
    } catch (err) {
      showToast(err.message || 'Live sync failed', 'error');
    } finally {
      setSyncingPrices(false);
    }
  };

  if (loading && !stats) {
    return <Loader fullScreen text="Loading Administrator Dashboard..." />;
  }

  const pendingStores = stores.filter((s) => s.status === 'pending');
  const approvedStores = stores.filter((s) => s.status === 'approved');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 text-xs font-bold uppercase mb-2">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-700" />
          <span>Agricultural Officer / Admin Control Center</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D] tracking-tight">
          Admin Governance Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review store license applications, manage user records, and publish official APMC mandi rates
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>REGISTERED USERS</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-slate-900">{stats?.totalUsers || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Farmers, dealers & admins</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>APPROVED STORES</span>
            <Store className="w-4 h-4 text-[#1F6F43]" />
          </div>
          <div className="text-3xl font-black text-[#1F6F43]">{stats?.approvedStores || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Active rural dealers</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-amber-700 text-xs font-bold mb-1">
            <span>PENDING APPROVALS</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-black text-amber-600">{stats?.pendingStores || 0}</div>
          <p className="text-[11px] text-amber-800/80 mt-1">Requires officer check</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold mb-1">
            <span>CROP PRICE RECORDS</span>
            <TrendingUp className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-3xl font-black text-sky-700">{stats?.totalCropPrices || 0}</div>
          <p className="text-[11px] text-slate-400 mt-1">Across {stats?.totalMarkets || 5} APMC mandis</p>
        </div>
      </div>

      {/* Section 1: Store Approvals Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#1F6F43]" />
              <span>Store License Applications ({pendingStores.length} Pending)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify address and phone before approving dealers onto the public map
            </p>
          </div>
        </div>

        {pendingStores.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            <span>All store registration requests have been addressed!</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5">Store Name</th>
                  <th className="py-3 px-5">Address</th>
                  <th className="py-3 px-5">Contact Phone</th>
                  <th className="py-3 px-5">Coordinates</th>
                  <th className="py-3 px-5 text-right">Verification Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingStores.map((st) => (
                  <tr key={st.store_id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-5 font-bold text-slate-900">{st.name}</td>
                    <td className="py-4 px-5 text-xs text-slate-600 max-w-xs">{st.address}</td>
                    <td className="py-4 px-5 text-xs font-semibold text-slate-700">{st.phone}</td>
                    <td className="py-4 px-5 text-xs text-slate-500 font-mono">
                      {st.lat.toFixed(4)}, {st.lng.toFixed(4)}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleApproveStore(st.store_id, st.name)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleRejectStore(st.store_id, st.name)}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section 2: Crop Price Administration */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-sky-600" />
              <span>APMC Mandi Price Manager</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Add or update modal prices published to the farmer dashboard
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="py-1.5 px-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-white"
            >
              {availableCrops.map((crop) => (
                <option key={crop} value={crop}>{CROP_LABELS[crop] || crop}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSyncLivePrices}
              disabled={syncingPrices}
              className="px-3.5 py-1.5 bg-sky-600 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 hover:bg-sky-700 disabled:opacity-60 shadow"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncingPrices ? 'animate-spin' : ''}`} />
              <span>{syncingPrices ? 'Syncing...' : 'Sync Live Prices'}</span>
            </button>

            <button
              onClick={() => setShowAddCropModal(true)}
              className="px-3.5 py-1.5 bg-[#1F6F43] text-white text-xs font-bold rounded-xl flex items-center gap-1 hover:bg-[#1B3A2D] shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Rate</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Mandi / Market</th>
                <th className="py-3 px-5">Variety</th>
                <th className="py-3 px-5">Price (₹ / quintal)</th>
                <th className="py-3 px-5">Date</th>
                <th className="py-3 px-5 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cropList.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 font-bold text-slate-800">{c.market}</td>
                  <td className="py-3.5 px-5 text-xs text-slate-600">{c.variety}</td>
                  <td className="py-3.5 px-5 font-black text-[#1F6F43]">{formatCurrency(c.price)}</td>
                  <td className="py-3.5 px-5 text-xs text-slate-400">{formatDate(c.date)}</td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={() => handleDeleteCropPrice(c.id, c.market)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: User Management Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <span>User Directory</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Farmers, registered store merchants and regional admins
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={userSearch}
              onChange={(e) => {
                setUserSearch(e.target.value);
                api.getUsersForAdmin({ search: e.target.value }).then(setUsers);
              }}
              placeholder="Search by name, email, phone..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1F6F43]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">User</th>
                <th className="py-3 px-5">Role</th>
                <th className="py-3 px-5">Phone</th>
                <th className="py-3 px-5">District / Region</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.user_id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5">
                    <div className="font-bold text-slate-800 text-xs sm:text-sm">{u.name}</div>
                    <div className="text-[11px] text-slate-400">{u.email?.endsWith('@phone.agriconnect.local') ? u.phone : u.email}</div>
                  </td>
                  <td className="py-3.5 px-5">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${
                        u.role === 'admin'
                          ? 'bg-indigo-100 text-indigo-800'
                          : u.role === 'store_owner'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-[#1F6F43]'
                      }`}
                    >
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-xs text-slate-600 font-mono">{u.phone}</td>
                  <td className="py-3.5 px-5 text-xs text-slate-500">{u.village || 'Telangana'}</td>
                  <td className="py-3.5 px-5 text-right">
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleDeleteUser(u.user_id, u.name)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove user"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AdminMachineryPanel />

      {/* Add Crop Price Modal */}
      {showAddCropModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Publish New {selectedCrop} Rate
            </h3>

            <form onSubmit={handleAddCropPrice} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  APMC Market Yard Name
                </label>
                <select
                  required
                  value={newCropMarket}
                  onChange={(e) => setNewCropMarket(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
                >
                  <option value="">Select APMC market yard</option>
                  {markets.map((m) => (
                    <option key={m.market_id} value={m.market_id}>
                      {m.name} ({m.district})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Crop Variety
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fine Super / Hybrid"
                  value={newCropVariety}
                  onChange={(e) => setNewCropVariety(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Rate (₹ per quintal)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 2350"
                  value={newCropPrice}
                  onChange={(e) => setNewCropPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCropModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#1F6F43] text-white text-xs font-bold hover:bg-[#1B3A2D] shadow"
                >
                  Publish Price
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
