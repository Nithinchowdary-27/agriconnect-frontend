import React, { useState, useEffect } from 'react';
import { 
  Store, 
  PackagePlus, 
  Edit3, 
  Trash2, 
  Save, 
  X, 
  AlertTriangle, 
  Check, 
  MapPin, 
  Phone, 
  Navigation,
  RefreshCw,
  PlusCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import StockBadge from '../components/StockBadge';
import AddInventoryModal from '../components/AddInventoryModal';
import Loader from '../components/Loader';
import { formatCurrency } from '../utils/formatters';
import { useToast } from '../context/ToastContext';
import { TELANGANA_DISTRICTS, parseLatLngFromInput } from '../utils/location';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [storeId, setStoreId] = useState(user?.store_id || null);

  const [store, setStore] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Inline editing state for an inventory item
  const [editingProductId, setEditingProductId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');

  // Add new product state
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedNewProduct, setSelectedNewProduct] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('');

  // Store profile editing state
  const [editingProfile, setEditingProfile] = useState(false);
  const [storeAddress, setStoreAddress] = useState('');
  const [storeDistrict, setStoreDistrict] = useState('');
  const [storePincode, setStorePincode] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeMapsInput, setStoreMapsInput] = useState('');
  const [storeLat, setStoreLat] = useState('');
  const [storeLng, setStoreLng] = useState('');

  const fetchStoreData = async () => {
    try {
      setLoading(true);
      let activeStoreId = storeId;
      if (!activeStoreId) {
        const myStores = await api.getMyStores();
        if (myStores.length === 0) {
          setStore(null);
          setInventory([]);
          setAllProducts(await api.getAllProducts());
          return;
        }
        activeStoreId = myStores[0].store_id;
        setStoreId(activeStoreId);
      }
      const [storeData, invData, prodList] = await Promise.all([
        api.getStoreById(activeStoreId),
        api.getInventory(activeStoreId),
        api.getAllProducts()
      ]);

      setStore(storeData);
      setInventory(invData);
      setAllProducts(prodList);

      setStoreAddress(storeData.address || '');
      setStoreDistrict(storeData.district || '');
      setStorePincode(storeData.pincode || '');
      setStorePhone(storeData.phone || '');
      setStoreLat(storeData.lat !== undefined && storeData.lat !== null ? String(storeData.lat) : '');
      setStoreLng(storeData.lng !== undefined && storeData.lng !== null ? String(storeData.lng) : '');
    } catch (err) {
      console.error(err);
      showToast('Error loading store inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  const handleStartEdit = (item) => {
    setEditingProductId(item.product_id);
    setEditPrice(item.price);
    setEditStock(item.stock);
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setEditPrice('');
    setEditStock('');
  };

  const handleSaveInline = async (productId) => {
    if (editPrice === '' || editStock === '' || Number(editPrice) < 0 || Number(editStock) < 0) {
      showToast('Please enter valid positive numbers for price and stock', 'error');
      return;
    }

    try {
      await api.updateInventoryItem(storeId, productId, {
        price: editPrice,
        stock: editStock
      });
      showToast('Inventory updated successfully', 'success');
      setEditingProductId(null);
      fetchStoreData();
    } catch (err) {
      showToast(err.message || 'Failed to update item', 'error');
    }
  };

  const handleDeleteItem = async (productId, productName) => {
    if (!window.confirm(`Are you sure you want to remove "${productName}" from your store inventory?`)) {
      return;
    }

    try {
      await api.deleteInventoryItem(storeId, productId);
      showToast('Item removed from inventory', 'info');
      fetchStoreData();
    } catch (err) {
      showToast(err.message || 'Failed to delete item', 'error');
    }
  };

  const handleAddNewItem = async (e) => {
    e.preventDefault();
    if (!selectedNewProduct || !newPrice || !newStock) {
      showToast('Please choose product and enter price & stock', 'error');
      return;
    }

    try {
      await api.addInventoryItem(storeId, {
        product_id: selectedNewProduct,
        price: Number(newPrice),
        stock: Number(newStock)
      });
      showToast('Product added to inventory!', 'success');
      setShowAddModal(false);
      setSelectedNewProduct('');
      setNewPrice('');
      setNewStock('');
      fetchStoreData();
    } catch (err) {
      showToast(err.message || 'Failed to add product', 'error');
    }
  };

  const handleMapsInputChange = (val) => {
    setStoreMapsInput(val);
    const parsed = parseLatLngFromInput(val);
    if (parsed) {
      setStoreLat(String(parsed.lat));
      setStoreLng(String(parsed.lng));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const cleanPin = String(storePincode || '').replace(/\D/g, '');
    const latNum = Number(storeLat);
    const lngNum = Number(storeLng);

    if (!storeDistrict.trim()) {
      showToast('Please select a district.', 'error');
      return;
    }
    if (!/^[0-9]{6}$/.test(cleanPin)) {
      showToast('Please enter a valid 6-digit pincode.', 'error');
      return;
    }
    if (
      storeLat === '' ||
      storeLng === '' ||
      !Number.isFinite(latNum) ||
      !Number.isFinite(lngNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lngNum < -180 ||
      lngNum > 180
    ) {
      showToast('Please enter valid latitude and longitude for your store.', 'error');
      return;
    }

    try {
      await api.updateStoreProfile(storeId, {
        address: storeAddress.trim(),
        district: storeDistrict.trim(),
        state: 'Telangana',
        pincode: cleanPin,
        phone: storePhone,
        lat: latNum,
        lng: lngNum
      });
      showToast('Store profile details updated successfully', 'success');
      setStoreMapsInput('');
      setEditingProfile(false);
      fetchStoreData();
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    }
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation not supported by browser', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStoreLat(String(Math.round(pos.coords.latitude * 1000000) / 1000000));
        setStoreLng(String(Math.round(pos.coords.longitude * 1000000) / 1000000));
        setStoreMapsInput('');
        showToast('Coordinates updated to device GPS', 'success');
      },
      () => showToast('Could not fetch GPS coordinates', 'error')
    );
  };

  // Compute low stock items (< 10 units)
  const lowStockItems = inventory.filter((i) => i.stock <= 10);

  if (loading) {
    return <Loader fullScreen text="Loading owner dashboard and stock levels..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase mb-2">
            <Store className="w-3.5 h-3.5 text-amber-700" />
            <span>Store Owner Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#1B3A2D] tracking-tight">
            {store?.name || 'My Agro Store'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your daily pricing, stock levels, and store profile
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-[#1F6F43] hover:bg-[#1B3A2D] text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Product</span>
          </button>

          <button
            onClick={() => setEditingProfile(!editingProfile)}
            className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all shadow-2xs"
          >
            <Edit3 className="w-4 h-4 text-emerald-600" />
            <span>Edit Store Profile</span>
          </button>
        </div>
      </div>

      {/* Low-Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-200 text-amber-800 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-amber-900 text-sm">
              Low Stock Warning ({lowStockItems.length} Products Need Replenishment)
            </h3>
            <p className="text-xs text-amber-800/90 mt-0.5">
              The following products have 10 or fewer units in stock:{' '}
              <strong>{lowStockItems.map((i) => i.product_name).join(', ')}</strong>. Update your inventory once stocks arrive.
            </p>
          </div>
        </div>
      )}

      {/* Store Profile Editor Drawer / Accordion */}
      {editingProfile && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-md space-y-4 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Store className="w-4 h-4 text-[#1F6F43]" />
              <span>Update Store Location & Contact Information</span>
            </h3>
            <button
              onClick={() => setEditingProfile(false)}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Physical Store Address
                </label>
                <input
                  type="text"
                  required
                  value={storeAddress}
                  onChange={(e) => setStoreAddress(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#1F6F43]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="text"
                  required
                  value={storePhone}
                  onChange={(e) => setStorePhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#1F6F43]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  District *
                </label>
                <select
                  required
                  value={storeDistrict}
                  onChange={(e) => setStoreDistrict(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:border-[#1F6F43]"
                >
                  <option value="">-- Select District --</option>
                  {TELANGANA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pincode *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={storePincode}
                  onChange={(e) => setStorePincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="e.g. 501510"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#1F6F43]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Paste Google Maps Coordinates or Full Link (auto-fills Lat/Lng)
              </label>
              <input
                type="text"
                value={storeMapsInput}
                onChange={(e) => handleMapsInputChange(e.target.value)}
                placeholder="e.g. 17.372420, 78.520912 or google.com/maps link"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1F6F43]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Map Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={storeLat}
                  onChange={(e) => setStoreLat(e.target.value)}
                  placeholder="e.g. 17.37242"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Map Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={storeLng}
                  onChange={(e) => setStoreLng(e.target.value)}
                  placeholder="e.g. 78.52091"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleDetectGPS}
                  className="w-full py-2 bg-emerald-50 text-[#1F6F43] border border-emerald-300 rounded-xl text-xs font-bold hover:bg-emerald-100 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get GPS Coordinates</span>
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setStoreMapsInput('');
                  setEditingProfile(false);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#1F6F43] text-white text-xs font-bold hover:bg-[#1B3A2D] shadow"
              >
                Save Profile Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inventory Table with Inline Editing */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Product Stock & Price Management
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click "Edit" on any row to change price or quantity inline
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {inventory.length} Items Listed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Product Name</th>
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-5">Selling Price (₹)</th>
                <th className="py-3 px-5">Stock Quantity</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventory.map((item) => {
                const isEditing = editingProductId === item.product_id;

                return (
                  <tr key={item.product_id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-5 font-bold text-slate-800">
                      <div>{item.product_name}</div>
                      <div className="text-[11px] text-slate-400 font-normal">per {item.unit}</div>
                    </td>

                    <td className="py-4 px-5">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        {item.category}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-500 font-bold">₹</span>
                          <input
                            type="number"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="w-24 px-2 py-1 border border-emerald-400 rounded-lg text-xs font-bold focus:outline-none"
                            autoFocus
                          />
                        </div>
                      ) : (
                        <span className="font-extrabold text-[#1F6F43] text-base">
                          {formatCurrency(item.price)}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          className="w-20 px-2 py-1 border border-emerald-400 rounded-lg text-xs font-bold focus:outline-none"
                        />
                      ) : (
                        <span className="font-bold text-slate-800 text-sm">
                          {item.stock} units
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5">
                      <StockBadge stock={isEditing ? Number(editStock) : item.stock} />
                    </td>

                    <td className="py-4 px-5 text-right">
                      {isEditing ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleSaveInline(item.product_id)}
                            className="p-1.5 bg-[#1F6F43] text-white rounded-lg hover:bg-[#1B3A2D] transition-colors"
                            title="Save changes"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="p-1.5 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleStartEdit(item)}
                            className="p-1.5 text-slate-500 hover:text-[#1F6F43] hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Inline edit price and stock"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.product_id, item.product_name)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete product from inventory"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Product Modal */}
      <AddInventoryModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        storeId={storeId}
        allProducts={allProducts}
        existingProductIds={inventory.map((item) => item.product_id)}
        onSuccess={async () => {
          await fetchStoreData();
        }}
        showToast={showToast}
      />
    </div>
  );
}
