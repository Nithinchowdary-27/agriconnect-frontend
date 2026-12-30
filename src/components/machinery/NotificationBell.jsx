import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { machineryApi } from '../../services/machineryApi';
import { formatIstDateTime } from '../../utils/machineryConstants';

export default function NotificationBell() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const panelRef = useRef(null);
  const mountedRef = useRef(true);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await machineryApi.getNotifications();
      if (!mountedRef.current) return;
      setNotifications(Array.isArray(data.notifications) ? data.notifications : []);
      setUnreadCount(Number(data.unread_count || 0));
    } catch {
      // Fail silently if backend endpoint is not yet live or user is offline
    }
  }, [isAuthenticated]);

  useEffect(() => {
    mountedRef.current = true;
    fetchNotifications();
    const id = setInterval(fetchNotifications, 45000);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  if (!isAuthenticated) return null;

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) fetchNotifications();
  };

  const handleMarkAll = async () => {
    try {
      await machineryApi.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      // ignore transient error
    }
  };

  const handleOpenNotification = async (item) => {
    if (!item.is_read) {
      try {
        await machineryApi.markNotificationRead(item.notification_id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.notification_id === item.notification_id ? { ...n, is_read: true } : n
          )
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // ignore transient error
      }
    }
    setOpen(false);
    if (user?.role === 'machine_owner') {
      navigate('/machine-owner/dashboard');
    } else if (user?.role === 'admin') {
      navigate('/admin');
    } else if (item.related_booking_id) {
      navigate('/my-bookings');
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={handleToggle}
        className="relative p-2 rounded-lg text-slate-600 hover:text-[#1F6F43] hover:bg-emerald-50 transition-colors"
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-emerald-50/50">
            <span className="text-sm font-bold text-[#1B3A2D]">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="flex items-center gap-1 text-xs font-semibold text-[#1F6F43] hover:underline"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-slate-500">
                No notifications yet.
              </div>
            ) : (
              notifications.slice(0, 20).map((item) => (
                <button
                  key={item.notification_id}
                  type="button"
                  onClick={() => handleOpenNotification(item)}
                  className={`w-full text-left px-4 py-3 transition-colors hover:bg-emerald-50/40 ${
                    item.is_read ? 'bg-white' : 'bg-emerald-50/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">{item.title}</span>
                    {!item.is_read && (
                      <span className="w-2 h-2 rounded-full bg-[#1F6F43] shrink-0 mt-1" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.message}</p>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1.5">
                    <Clock className="w-3 h-3" />
                    <span>{formatIstDateTime(item.created_at)}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
