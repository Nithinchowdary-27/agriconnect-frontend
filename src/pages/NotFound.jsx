import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ArrowLeft, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-5">
        <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-[#1F6F43] flex items-center justify-center mx-auto text-4xl font-black">
          404
        </div>
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900">Page Not Found</h1>
          <p className="text-xs text-slate-500">
            The crop page or store destination you are looking for does not exist or has moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
          <Link
            to="/"
            className="w-full sm:w-auto px-5 py-2.5 bg-[#1F6F43] text-white text-xs font-bold rounded-xl hover:bg-[#1B3A2D] transition-colors flex items-center justify-center gap-1.5"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Return to Home</span>
          </Link>
          <Link
            to="/search"
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Products</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
