import { apiRequest } from './apiClient.js';

export const publicService = {
  async getHealth() {
    const res = await apiRequest('/health', { skipAuthRefresh: true });
    return res.data;
  },

  async getServices() {
    const res = await apiRequest('/public/services', { skipAuthRefresh: true });
    return res.data || [];
  },

  async getLicenseClasses() {
    const res = await apiRequest('/public/license-classes', { skipAuthRefresh: true });
    return res.data || [];
  },

  async getTestTypes() {
    const res = await apiRequest('/public/test-types', { skipAuthRefresh: true });
    return res.data || [];
  },

  async getGovernorates() {
    const res = await apiRequest('/public/governorates', { skipAuthRefresh: true });
    return res.data || [];
  },

  async getCountries() {
    const res = await apiRequest('/public/countries', { skipAuthRefresh: true });
    return res.data || [];
  },

  async getNews({ page = 1, limit = 12 } = {}) {
    const res = await apiRequest('/public/news', {
      params: { page, limit },
      skipAuthRefresh: true,
    });
    return { items: res.data || [], meta: res.meta || null };
  },

  async getNewsArticle(slugOrId) {
    const res = await apiRequest(`/public/news/${encodeURIComponent(slugOrId)}`, {
      skipAuthRefresh: true,
    });
    return res.data;
  },
};
