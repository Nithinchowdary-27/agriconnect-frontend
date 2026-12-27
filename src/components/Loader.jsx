import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loader({ fullScreen = false, text = 'Loading...' }) {
  if (fullScreen) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-10 h-10 text-[#1F6F43] animate-spin mb-3" />
        <p className="text-slate-600 font-medium text-sm animate-pulse">{text}</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2 p-6 text-slate-500 text-sm">
      <Loader2 className="w-5 h-5 text-[#1F6F43] animate-spin" />
      <span>{text}</span>
    </div>
  );
}

export function ProductSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm animate-pulse">
      <div className="h-40 bg-slate-200 rounded-xl mb-4"></div>
      <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-slate-200 rounded w-1/2 mb-4"></div>
      <div className="flex justify-between items-center pt-3 border-t border-slate-100">
        <div className="h-6 bg-slate-200 rounded w-20"></div>
        <div className="h-6 bg-slate-200 rounded w-16"></div>
      </div>
    </div>
  );
}
