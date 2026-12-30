import { apiClient } from './api';
import { compressImageForScan } from '../utils/imageCompress';

function cleanDigitsPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length > 10 && digits.startsWith('91')) return digits.slice(2);
  return digits;
}

async function putFileToSignedUrl(signedUrl, file, contentType) {
  const res = await fetch(signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body: file
  });
  if (!res.ok) {
    throw new Error(`File upload failed (HTTP ${res.status}). Please try again.`);
  }
}

export const machineryApi = {
  // Public / Farmer discovery
  async searchMachinery(params = {}) {
    const cleanParams = {};
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) {
        cleanParams[k] = typeof v === 'boolean' ? String(v) : v;
      }
    });
    const res = await apiClient.get('/machinery/search', { params: cleanParams });
    return res.data?.data?.machines || [];
  },

  async getMachineDetails(machineId) {
    const res = await apiClient.get(`/machinery/${machineId}`);
    return res.data?.data || { machine: null, reviews: [], busy_windows: [] };
  },

  async estimateQuote(machineId, payload) {
    const res = await apiClient.post(`/machinery/${machineId}/estimate`, payload);
    return res.data?.data?.estimate || null;
  },

  // Bookings (Farmer / Shared)
  async createBooking(payload) {
    const normalized = {
      ...payload,
      farmer_phone: cleanDigitsPhone(payload.farmer_phone),
      emergency_contact: payload.emergency_contact
        ? cleanDigitsPhone(payload.emergency_contact) || null
        : null
    };
    const res = await apiClient.post('/bookings', normalized);
    return res.data?.data?.booking || null;
  },

  async getMyBookings() {
    const res = await apiClient.get('/bookings/my');
    return res.data?.data?.bookings || [];
  },

  async getBookingById(bookingId) {
    const res = await apiClient.get(`/bookings/${bookingId}`);
    return res.data?.data?.booking || null;
  },

  async cancelBooking(bookingId, reason = '') {
    const res = await apiClient.patch(`/bookings/${bookingId}/cancel`, {
      reason: reason.trim() || null
    });
    return res.data?.data?.booking || null;
  },

  async rescheduleBooking(bookingId, payload) {
    const res = await apiClient.patch(`/bookings/${bookingId}/reschedule`, payload);
    return res.data?.data?.booking || null;
  },

  async submitReview(bookingId, { rating, comment = '' }) {
    const res = await apiClient.post(`/bookings/${bookingId}/review`, {
      rating: Number(rating),
      comment: comment.trim() || null
    });
    return res.data?.data?.review || null;
  },

  // Machine Owner Profile & Verification
  async getOwnerProfile() {
    const res = await apiClient.get('/owner/machinery-profile');
    return res.data?.data?.profile || null;
  },

  async createOwnerProfile(payload) {
    const res = await apiClient.post('/owner/machinery-profile', {
      ...payload,
      contact_phone: cleanDigitsPhone(payload.contact_phone),
      emergency_phone: payload.emergency_phone
        ? cleanDigitsPhone(payload.emergency_phone) || null
        : null
    });
    return res.data?.data?.profile || null;
  },

  async updateOwnerProfile(payload) {
    const body = { ...payload };
    if (body.contact_phone !== undefined) {
      body.contact_phone = cleanDigitsPhone(body.contact_phone);
    }
    if (body.emergency_phone !== undefined) {
      body.emergency_phone = body.emergency_phone
        ? cleanDigitsPhone(body.emergency_phone) || null
        : null;
    }
    const res = await apiClient.put('/owner/machinery-profile', body);
    return res.data?.data?.profile || null;
  },

  async uploadVerificationDoc(file) {
    if (!file) throw new Error('Please select a document file.');
    const isPdf = file.type === 'application/pdf';
    if (isPdf && file.size > 5 * 1024 * 1024) {
      throw new Error('PDF file must be 5 MB or smaller.');
    }
    const prepared = isPdf
      ? file
      : await compressImageForScan(file, { maxSide: 1400, quality: 0.82 });
    const contentType = isPdf ? 'application/pdf' : prepared.type || 'image/jpeg';

    const urlRes = await apiClient.post('/owner/machinery-profile/verification-upload-url', {
      content_type: contentType,
      file_name: file.name
    });
    const uploadInfo = urlRes.data?.data;
    if (!uploadInfo?.signed_url || !uploadInfo?.storage_path) {
      throw new Error('Could not obtain upload URL.');
    }
    await putFileToSignedUrl(uploadInfo.signed_url, prepared, contentType);
    return uploadInfo.storage_path;
  },

  // Owner Machines CRUD
  async getOwnerMachines() {
    const res = await apiClient.get('/owner/machines');
    return res.data?.data?.machines || [];
  },

  async createOwnerMachine(payload) {
    const res = await apiClient.post('/owner/machines', payload);
    return res.data?.data?.machine || null;
  },

  async updateOwnerMachine(machineId, payload) {
    const res = await apiClient.put(`/owner/machines/${machineId}`, payload);
    return res.data?.data?.machine || null;
  },

  async deleteOwnerMachine(machineId) {
    await apiClient.delete(`/owner/machines/${machineId}`);
  },

  // Owner Machine Photos
  async uploadMachinePhoto(machineId, file, isPrimary = false) {
    if (!file) throw new Error('Please select a photo.');
    const prepared = await compressImageForScan(file, { maxSide: 1280, quality: 0.8 });
    const contentType = prepared.type || 'image/jpeg';

    const urlRes = await apiClient.post(`/owner/machines/${machineId}/images/upload-url`, {
      content_type: contentType,
      file_name: file.name
    });
    const uploadInfo = urlRes.data?.data;
    if (!uploadInfo?.signed_url || !uploadInfo?.storage_path) {
      throw new Error('Could not obtain image upload URL.');
    }
    await putFileToSignedUrl(uploadInfo.signed_url, prepared, contentType);

    const confirmRes = await apiClient.post(`/owner/machines/${machineId}/images`, {
      storage_path: uploadInfo.storage_path,
      is_primary: isPrimary
    });
    return confirmRes.data?.data?.image || null;
  },

  async deleteMachinePhoto(machineId, imageId) {
    await apiClient.delete(`/owner/machines/${machineId}/images/${imageId}`);
  },

  // Owner Blocked Dates
  async getBlockedDates(machineId) {
    const res = await apiClient.get(`/owner/machines/${machineId}/blocked-dates`);
    return res.data?.data?.blocked_dates || [];
  },

  async addBlockedDate(machineId, payload) {
    const res = await apiClient.post(`/owner/machines/${machineId}/blocked-dates`, payload);
    return res.data?.data?.blocked_date || null;
  },

  async deleteBlockedDate(machineId, blockId) {
    await apiClient.delete(`/owner/machines/${machineId}/blocked-dates/${blockId}`);
  },

  // Owner Bookings
  async getOwnerBookings() {
    const res = await apiClient.get('/owner/bookings');
    return res.data?.data?.bookings || [];
  },

  async updateOwnerBookingStatus(bookingId, { status, note = '' }) {
    const res = await apiClient.patch(`/owner/bookings/${bookingId}/status`, {
      status,
      note: note.trim() || null
    });
    return res.data?.data?.booking || null;
  },

  // Notifications
  async getNotifications() {
    const res = await apiClient.get('/notifications');
    return res.data?.data || { notifications: [], unread_count: 0 };
  },

  async markNotificationRead(notificationId) {
    await apiClient.patch(`/notifications/${notificationId}/read`);
  },

  async markAllNotificationsRead() {
    await apiClient.patch('/notifications/read-all');
  },

  // Admin Machinery Oversight
  async adminGetProviders(status = '') {
    const params = status ? { status } : {};
    const res = await apiClient.get('/admin/machinery/providers', { params });
    return res.data?.data?.providers || [];
  },

  async adminVerifyProvider(providerId, { approval_status, rejection_reason = '' }) {
    const res = await apiClient.patch(`/admin/machinery/providers/${providerId}/verify`, {
      approval_status,
      rejection_reason: rejection_reason.trim() || null
    });
    return res.data?.data?.provider || null;
  },

  async adminGetMachines() {
    const res = await apiClient.get('/admin/machinery/machines');
    return res.data?.data?.machines || [];
  },

  async adminSetMachineApproval(machineId, isApproved) {
    const res = await apiClient.patch(`/admin/machinery/machines/${machineId}/approval`, {
      is_approved: Boolean(isApproved)
    });
    return res.data?.data?.machine || null;
  },

  async adminGetBookings(status = '') {
    const params = status ? { status } : {};
    const res = await apiClient.get('/admin/machinery/bookings', { params });
    return res.data?.data?.bookings || [];
  },

  async adminOverrideBooking(bookingId, { status, note }) {
    const res = await apiClient.patch(`/admin/machinery/bookings/${bookingId}/override`, {
      status,
      note: note.trim()
    });
    return res.data?.data?.booking || null;
  },

  async adminGetReviews() {
    const res = await apiClient.get('/admin/machinery/reviews');
    return res.data?.data?.reviews || [];
  },

  async adminFlagReview(reviewId, isFlagged) {
    const res = await apiClient.patch(`/admin/machinery/reviews/${reviewId}/flag`, {
      is_flagged: Boolean(isFlagged)
    });
    return res.data?.data?.review || null;
  }
};
