/**
 * Currency and text formatting helpers
 */

export function formatCurrency(amount) {
  if (amount === undefined || amount === null) return "₹0";
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatDate(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function getStockStatus(stock) {
  if (stock === 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-800 border-red-200', dot: 'bg-red-500' };
  if (stock <= 10) return { label: 'Low Stock', color: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500' };
  return { label: 'In Stock', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500' };
}
