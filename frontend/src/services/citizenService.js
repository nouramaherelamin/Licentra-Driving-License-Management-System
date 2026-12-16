import { apiRequest } from './apiClient.js';
import { generateIdempotencyKey } from '../utils/formatters.js';

export const citizenService = {
  async getOverview() {
    const res = await apiRequest('/me/overview');
    return res.data;
  },

  async getProfile() {
    const res = await apiRequest('/me/profile');
    return res.data;
  },

  async updateProfile(payload) {
    const res = await apiRequest('/me/profile', { method: 'PATCH', body: payload });
    return res.data;
  },

  async uploadProfilePhoto(file) {
    const formData = new FormData();
    formData.append('photo', file);
    const res = await apiRequest('/me/profile/photo', {
      method: 'PUT',
      body: formData,
      isFormData: true,
    });
    return res.data;
  },

  async getDocuments() {
    const res = await apiRequest('/me/documents');
    return res.data || [];
  },

  async uploadDocument({ type, file }) {
    const formData = new FormData();
    formData.append('type', type);
    formData.append('file', file);
    const res = await apiRequest('/me/documents', {
      method: 'POST',
      body: formData,
      isFormData: true,
    });
    return res.data;
  },

  async deleteDocument(id) {
    const res = await apiRequest(`/me/documents/${id}`, { method: 'DELETE' });
    return res.data;
  },

  async checkEligibility(payload) {
    const res = await apiRequest('/me/eligibility', { method: 'POST', body: payload });
    return res.data;
  },

  async getApplications(params = {}) {
    const res = await apiRequest('/me/applications', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getApplication(id) {
    const res = await apiRequest(`/me/applications/${id}`);
    return res.data;
  },

  async submitApplication(payload) {
    const res = await apiRequest('/me/applications', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('app'),
    });
    return res.data;
  },

  async cancelApplication(id, reason = '') {
    const res = await apiRequest(`/me/applications/${id}/cancel`, {
      method: 'POST',
      body: reason ? { reason } : {},
    });
    return res.data;
  },

  async getPayments(params = {}) {
    const res = await apiRequest('/me/payments', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getPayment(paymentId) {
    const res = await apiRequest(`/me/payments/${paymentId}`);
    return res.data;
  },

  async initiatePayment(payload) {
    const res = await apiRequest('/me/payments', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('pay'),
    });
    return res.data;
  },

  async simulatePayment(paymentId, outcome = 'paid') {
    const res = await apiRequest(`/me/payments/${paymentId}/simulate`, {
      method: 'POST',
      body: { outcome },
    });
    return res.data;
  },

  async getAvailableSlots(params = {}) {
    const res = await apiRequest('/me/available-slots', { params });
    const data = res.data;
    if (Array.isArray(data)) {
      return { selfBookingAllowed: true, minLeadHours: 0, slots: data };
    }
    return {
      selfBookingAllowed: data?.selfBookingAllowed ?? true,
      minLeadHours: data?.minLeadHours ?? 0,
      slots: Array.isArray(data?.slots) ? data.slots : Array.isArray(data?.items) ? data.items : [],
    };
  },

  async getTestAppointments(params = {}) {
    const res = await apiRequest('/me/test-appointments', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async bookTestAppointment(payload) {
    const res = await apiRequest('/me/test-appointments', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('appt'),
    });
    return res.data;
  },

  async bookRetakeAppointment(payload) {
    const res = await apiRequest('/me/test-appointments/retake', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('retake'),
    });
    return res.data;
  },

  async rescheduleTestAppointment(id, payload) {
    const res = await apiRequest(`/me/test-appointments/${id}/reschedule`, {
      method: 'PATCH',
      body: payload,
    });
    return res.data;
  },

  async cancelTestAppointment(id, reason = '') {
    const res = await apiRequest(`/me/test-appointments/${id}/cancel`, {
      method: 'POST',
      body: reason ? { reason } : {},
    });
    return res.data;
  },

  async getLicenses(params = {}) {
    const res = await apiRequest('/me/licenses', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getLicense(id) {
    const res = await apiRequest(`/me/licenses/${id}`);
    return res.data;
  },

  async getDetentions(params = {}) {
    const res = await apiRequest('/me/detentions', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getInternationalLicenses(params = {}) {
    const res = await apiRequest('/me/international-licenses', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getNotifications(params = {}) {
    const res = await apiRequest('/me/notifications', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getUnreadNotificationsCount() {
    const res = await apiRequest('/me/notifications/unread-count');
    return res.data?.unreadCount ?? 0;
  },

  async markNotificationRead(id) {
    const res = await apiRequest(`/me/notifications/${id}/read`, { method: 'PATCH' });
    return res.data;
  },

  async markAllNotificationsRead() {
    const res = await apiRequest('/me/notifications/read-all', { method: 'POST' });
    return res.data;
  },
};
