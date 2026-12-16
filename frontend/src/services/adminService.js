import { apiRequest } from './apiClient.js';
import { generateIdempotencyKey } from '../utils/formatters.js';

export const adminService = {
  // Dashboard
  async getDashboardStats() {
    const res = await apiRequest('/dashboard/stats');
    return res.data;
  },

  async getDashboardQueues() {
    const res = await apiRequest('/dashboard/queues');
    return res.data;
  },

  // Applications
  async getApplications(params = {}) {
    const res = await apiRequest('/applications', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getApplication(id) {
    const res = await apiRequest(`/applications/${id}`);
    return res.data;
  },

  async getIssuanceCheck(id) {
    const res = await apiRequest(`/applications/${id}/issuance-check`);
    return res.data;
  },

  async createCounterApplication(payload) {
    const res = await apiRequest('/applications', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('counter-app'),
    });
    return res.data;
  },

  async approveApplication(id, notes = '') {
    const res = await apiRequest(`/applications/${id}/approve`, {
      method: 'POST',
      body: notes ? { notes } : {},
    });
    return res.data;
  },

  async rejectApplication(id, reason) {
    const res = await apiRequest(`/applications/${id}/reject`, {
      method: 'POST',
      body: { reason },
    });
    return res.data;
  },

  async cancelApplication(id, reason = '') {
    const res = await apiRequest(`/applications/${id}/cancel`, {
      method: 'POST',
      body: reason ? { reason } : {},
    });
    return res.data;
  },

  // People
  async getPeople(params = {}) {
    const res = await apiRequest('/people', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async lookupPerson(params = {}) {
    const res = await apiRequest('/people/lookup', { params });
    return res.data;
  },

  async getPerson(id) {
    const res = await apiRequest(`/people/${id}`);
    return res.data;
  },

  async createPerson(payload) {
    const res = await apiRequest('/people', { method: 'POST', body: payload });
    return res.data;
  },

  async updatePerson(id, payload) {
    const res = await apiRequest(`/people/${id}`, { method: 'PATCH', body: payload });
    return res.data;
  },

  async verifyPersonIdentity(id, notes = '') {
    const res = await apiRequest(`/people/${id}/verify-identity`, {
      method: 'POST',
      body: notes ? { notes } : {},
    });
    return res.data;
  },

  // Documents
  async getDocuments(params = {}) {
    const res = await apiRequest('/documents', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async acceptDocument(id) {
    const res = await apiRequest(`/documents/${id}/accept`, { method: 'POST' });
    return res.data;
  },

  async rejectDocument(id, reason) {
    const res = await apiRequest(`/documents/${id}/reject`, {
      method: 'POST',
      body: { reason },
    });
    return res.data;
  },

  // Testing (Slots, Appointments, Grading)
  async getTestQueue(params = {}) {
    const res = await apiRequest('/tests/queue', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async recordTestResult(payload) {
    const res = await apiRequest('/tests', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('test-result'),
    });
    return res.data;
  },

  async getTestSlots(params = {}) {
    const res = await apiRequest('/test-slots', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async createTestSlot(payload) {
    const res = await apiRequest('/test-slots', { method: 'POST', body: payload });
    return res.data;
  },

  async deleteTestSlot(id) {
    const res = await apiRequest(`/test-slots/${id}`, { method: 'DELETE' });
    return res.data;
  },

  async getTestAppointments(params = {}) {
    const res = await apiRequest('/test-appointments', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async markAppointmentNoShow(id) {
    const res = await apiRequest(`/test-appointments/${id}/no-show`, { method: 'POST' });
    return res.data;
  },

  async cancelTestAppointment(id, reason = '') {
    const res = await apiRequest(`/test-appointments/${id}/cancel`, {
      method: 'POST',
      body: reason ? { reason } : {},
    });
    return res.data;
  },

  // Licensing, Detentions, IDP
  async getLicenses(params = {}) {
    const res = await apiRequest('/licenses', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async issueLicense(payload) {
    const res = await apiRequest('/licenses/issue', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('issue-lic'),
    });
    return res.data;
  },

  async renewLicense(payload) {
    const res = await apiRequest('/licenses/renew', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('renew-lic'),
    });
    return res.data;
  },

  async replaceLicense(payload) {
    const res = await apiRequest('/licenses/replace', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('replace-lic'),
    });
    return res.data;
  },

  async getDetentions(params = {}) {
    const res = await apiRequest('/detentions', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async createDetention(payload) {
    const res = await apiRequest('/detentions', { method: 'POST', body: payload });
    return res.data;
  },

  async releaseDetention(payload) {
    const res = await apiRequest('/detentions/release', { method: 'POST', body: payload });
    return res.data;
  },

  async getInternationalLicenses(params = {}) {
    const res = await apiRequest('/international-licenses', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async issueInternationalLicense(payload) {
    const res = await apiRequest('/international-licenses/issue', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('issue-idp'),
    });
    return res.data;
  },

  // Payments
  async getPayments(params = {}) {
    const res = await apiRequest('/payments', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getPayment(id) {
    const res = await apiRequest(`/payments/${id}`);
    return res.data;
  },

  async collectCashPayment(payload) {
    const res = await apiRequest('/payments/cash', {
      method: 'POST',
      body: payload,
      idempotencyKey: generateIdempotencyKey('cash-pay'),
    });
    return res.data;
  },

  async refundPayment(id, reason) {
    const res = await apiRequest(`/payments/${id}/refund`, {
      method: 'POST',
      body: { reason },
    });
    return res.data;
  },

  // Reference, Users, Roles, News, Audit
  async getUsers(params = {}) {
    const res = await apiRequest('/users', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getRoles() {
    const res = await apiRequest('/roles');
    return res.data || [];
  },

  async getAuditLogs(params = {}) {
    const res = await apiRequest('/audit-logs', { params });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getSettings() {
    const res = await apiRequest('/settings');
    return res.data || [];
  },

  async getNews(params = {}) {
    const res = await apiRequest('/news', { params });
    return { items: res.data || [], meta: res.meta || null };
  },
};
