import React, { useMemo, useState } from 'react';
import { CheckCircle2, Loader2, Package, Plus, Search, X } from 'lucide-react';
import * as api from '../services/api';

const CATEGORY_OPTIONS = [
  { value: 'fertilizer', label: 'Fertilizer' },
  { value: 'pesticide', label: 'Pesticide' },
  { value: 'seed', label: 'Seed' },
  { value: 'farm_essential', label: 'Farm Essentials' }
];

const UNIT_OPTIONS = [
  { value: 'kg', label: 'kg (kilogram)' },
  { value: 'litre', label: 'litre' },
  { value: 'packet', label: 'packet' }
];

export default function AddInventoryModal({
  isOpen,
  onClose,
  storeId,
  allProducts = [],
  existingProductIds = [],
  onSuccess,
  showToast
}) {
  const [mode, setMode] = useState('catalog');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');

  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('pesticide');
  const [customUnit, setCustomUnit] = useState('packet');
  const [customDescription, setCustomDescription] = useState('');

  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const existingSet = useMemo(
    () => new Set(existingProductIds.filter(Boolean)),
    [existingProductIds]
  );

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (!q) return true;
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q)
      );
    });
  }, [allProducts, searchTerm]);

  const selectedProduct = useMemo(
    () => allProducts.find((p) => p.product_id === selectedProductId) || null,
    [allProducts, selectedProductId]
  );

  if (!isOpen) return null;

  const clearFields = () => {
    setMode('catalog');
    setSearchTerm('');
    setSelectedProductId('');
    setCustomName('');
    setCustomCategory('pesticide');
    setCustomUnit('packet');
    setCustomDescription('');
    setPrice('');
    setStock('');
    setErrorMsg('');
  };

  const resetAndClose = () => {
    if (submitting) return;
    clearFields();
    onClose();
  };

  const switchToManualWithQuery = () => {
    setMode('manual');
    if (searchTerm.trim() && !customName.trim()) {
      setCustomName(searchTerm.trim());
    }
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setErrorMsg('Please enter a valid price greater than 0.');
      return;
    }
    if (!Number.isInteger(numericStock) || numericStock < 0) {
      setErrorMsg('Stock quantity must be a whole number (0 or more).');
      return;
    }

    setSubmitting(true);
    try {
      let targetProductId = selectedProductId;
      let createdProduct = null;

      if (mode === 'catalog') {
        if (!targetProductId) {
          setErrorMsg('Please select a product from the list or switch to Add Manually.');
          setSubmitting(false);
          return;
        }
        if (existingSet.has(targetProductId)) {
          setErrorMsg('This product is already in your store inventory.');
          setSubmitting(false);
          return;
        }
      } else {
        const cleanName = customName.replace(/\s+/g, ' ').trim();
        if (cleanName.length < 2) {
          setErrorMsg('Enter a product name (at least 2 characters).');
          setSubmitting(false);
          return;
        }

        const { product, created } = await api.createProduct({
          name: cleanName,
          category: customCategory,
          unit: customUnit,
          description: customDescription.trim()
        });

        if (!product?.product_id) {
          throw new Error('Could not save product to catalog.');
        }

        targetProductId = product.product_id;
        createdProduct = product;

        if (existingSet.has(targetProductId)) {
          setErrorMsg('This product already exists in your store inventory.');
          setSubmitting(false);
          return;
        }

        if (!created && showToast) {
          showToast('Matched existing catalog product for price comparison.', 'info');
        }
      }

      await api.addInventoryItem(storeId, {
        product_id: targetProductId,
        price: numericPrice,
        stock: numericStock
      });

      if (showToast) {
        showToast('Product added to your store inventory!', 'success');
      }

      if (onSuccess) {
        await onSuccess(createdProduct);
      }

      clearFields();
      onClose();
    } catch (err) {
      const msg =
        err?.message ||
        err?.response?.data?.message ||
        'Could not add product. Please try again.';
      setErrorMsg(msg);
      if (showToast) showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#1F6F43] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <h3 className="text-base font-extrabold text-[#1B3A2D]">
              Add Product to Store
            </h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('catalog');
                setErrorMsg('');
              }}
              className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                mode === 'catalog'
                  ? 'bg-white text-[#1F6F43] shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Pick from Catalog</span>
            </button>
            <button
              type="button"
              onClick={switchToManualWithQuery}
              className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                mode === 'manual'
                  ? 'bg-white text-[#1F6F43] shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Manually</span>
            </button>
          </div>

          {mode === 'catalog' ? (
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Type name, brand, or formula (e.g. Urea, Coragen)..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#1F6F43]"
                />
              </div>

              <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((p) => {
                    const alreadyAdded = existingSet.has(p.product_id);
                    const isSelected = selectedProductId === p.product_id;
                    return (
                      <button
                        key={p.product_id}
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => {
                          setSelectedProductId(p.product_id);
                          setErrorMsg('');
                        }}
                        className={`w-full text-left px-3 py-2.5 text-xs flex items-center justify-between gap-2 transition-colors ${
                          alreadyAdded
                            ? 'bg-slate-50 text-slate-400 cursor-not-allowed'
                            : isSelected
                            ? 'bg-emerald-50 text-[#1B3A2D]'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold truncate">{p.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {p.category} · per {p.unit}
                          </div>
                        </div>
                        {alreadyAdded ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-500 shrink-0">
                            Added
                          </span>
                        ) : isSelected ? (
                          <CheckCircle2 className="w-4 h-4 text-[#1F6F43] shrink-0" />
                        ) : null}
                      </button>
                    );
                  })
                ) : (
                  <div className="p-4 text-center space-y-2 text-xs text-slate-500">
                    <div>No matching product found in catalog.</div>
                    <button
                      type="button"
                      onClick={switchToManualWithQuery}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-[#1F6F43] font-bold hover:bg-emerald-100"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        Add "{searchTerm.trim() || 'new product'}" manually
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {selectedProduct && (
                <div className="text-[11px] text-[#1F6F43] bg-emerald-50 px-3 py-1.5 rounded-lg font-semibold">
                  Selected: {selectedProduct.name} ({selectedProduct.category}, per{' '}
                  {selectedProduct.unit})
                </div>
              )}

              <button
                type="button"
                onClick={switchToManualWithQuery}
                className="text-[11px] font-semibold text-[#1F6F43] hover:underline"
              >
                Can't find your brand or item? Add it manually →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Coragen 150ml, IFFCO Urea 45kg, Cotton Seeds"
                  maxLength={200}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#1F6F43]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#1F6F43]"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Unit *
                  </label>
                  <select
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#1F6F43]"
                  >
                    {UNIT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Brand / Active Formula / Details (helps search & photo scan)
                </label>
                <textarea
                  rows={2}
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  maxLength={1000}
                  placeholder="e.g. Chlorantraniliprole 18.5% SC, FMC, stem borer control"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#1F6F43]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Price (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 266"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#1F6F43]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                step="1"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="e.g. 25"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#1F6F43]"
                required
              />
            </div>
          </div>

          {errorMsg && (
            <div className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={resetAndClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-[#1F6F43] hover:bg-[#1B3A2D] text-white text-xs font-bold shadow-sm inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>{mode === 'manual' ? 'Create & Add Stock' : 'Add to Store'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
