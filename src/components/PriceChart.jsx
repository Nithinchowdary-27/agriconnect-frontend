import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { formatCurrency } from '../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs space-y-1">
        <div className="font-bold text-sm text-emerald-400">{data.market}</div>
        <div>Price: <strong className="text-white text-sm">{formatCurrency(data.price)}</strong> / quintal</div>
        <div className="text-slate-300">Variety: {data.variety || 'Standard'}</div>
        <div className="text-slate-400">Date: {data.date}</div>
        {data.distance !== null && data.distance !== undefined && (
          <div className="text-amber-300 font-semibold mt-1">
            Distance: {data.distance} km away
          </div>
        )}
      </div>
    );
  }
  return null;
};

export default function PriceChart({ prices = [], crop = 'Crop' }) {
  if (!prices || prices.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-400 text-sm">
        No price data available for comparison
      </div>
    );
  }

  // Find maximum price
  const maxPrice = Math.max(...prices.map((p) => p.price));

  return (
    <div className="w-full h-80 pt-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={prices}
          margin={{ top: 20, right: 20, left: 0, bottom: 40 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="market"
            tick={{ fill: '#475569', fontSize: 11 }}
            angle={-25}
            textAnchor="end"
            interval={0}
            height={50}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(val) => `₹${val}`}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="price" radius={[8, 8, 0, 0]}>
            {prices.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.price === maxPrice ? '#1F6F43' : '#64748B'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
