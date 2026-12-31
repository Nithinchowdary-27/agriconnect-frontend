import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Save, 
  Sprout, 
  LogOut, 
  Check 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const { user, logout, updateUserProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [village, setVillage] = useState(user?.village || 'Shamshabad, Telangana');
  const [editing, setEditing] = useState(false);

  if (!user) {
    return null;
  }

  const handleSave = (e) => {
    e.preventDefault();
    updateUserProfile({ name, phone, village });
    showToast('Profile information updated successfully!', 'success');
    setEditing(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Profile Card Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-slate-100 text-center sm:text-left">
          <div className="w-20 h-20 rounded-2xl bg-[#1F6F43] text-white flex items-center justify-center font-black text-3xl uppercase shadow-md shadow-emerald-900/10">
            {user.name.charAt(0)}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {user.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-[#1F6F43]">
                {user.role.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              AgriConnect Verified Member • {user.email?.endsWith('@phone.agriconnect.local') ? user.phone : user.email}
            </p>
          </div>
        </div>

        {/* Profile Details Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                type="text"
                disabled={!editing}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium ${
                  editing
                    ? 'border-emerald-400 bg-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm font-medium cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                disabled={!editing}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium ${
                  editing
                    ? 'border-emerald-400 bg-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Village / Town / District
              </label>
              <input
                type="text"
                disabled={!editing}
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium ${
                  editing
                    ? 'border-emerald-400 bg-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              />
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            {editing ? (
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#1F6F43] hover:bg-[#1B3A2D] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="px-5 py-2.5 bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 rounded-xl text-xs font-bold shadow-2xs"
              >
                Edit Profile
              </button>
            )}

            <button
              type="button"
              onClick={logout}
              className="px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
