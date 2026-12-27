import React from 'react';
import { getStockStatus } from '../utils/formatters';

export default function StockBadge({ stock }) {
  const { label, color, dot } = getStockStatus(stock);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${color}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`}></span>
      {label}
      {stock > 0 && stock <= 10 && (
        <span className="font-mono text-[10px] opacity-80">({stock} left)</span>
      )}
    </span>
  );
}
