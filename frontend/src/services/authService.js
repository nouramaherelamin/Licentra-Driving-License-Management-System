import { apiRequest, refreshAccessToken, setAuthToken } from './apiClient.js';

export const authService = {
  async registerCitizen(payload) {
    const res = await apiRequest('/auth/citizen/register', {
      method: 'POST',
      body: payload,
      skipAuthRefresh: true,
    });
    if (res.data?.accessToken) {
      setAuthToken(res.data.accessToken, 'citizen');
    }
    return res.data;
  },

  async loginCitizen({ nationalId, password }) {
    const res = await apiRequest('/auth/citizen/login', {
      method: 'POST',
      body: { nationalId, password },
      skipAuthRefresh: true,
    });
    if (res.data?.accessToken) {
      setAuthToken(res.data.accessToken, 'citizen');
    }
    return res.data;
  },

  async loginStaff({ username, password }) {
    const res = await apiRequest('/auth/staff/login', {
      method: 'POST',
      body: { username, password },
      skipAuthRefresh: true,
    });
    if (res.data?.accessToken) {
      setAuthToken(res.data.accessToken, 'staff');
    }
    return res.data;
  },

  async refresh(audience = null) {
    return refreshAccessToken(audience);
  },

  async getMe() {
    const res = await apiRequest('/auth/me');
    return res.data;
  },

  async logout(audience = null) {
    try {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: audience ? { audience } : {},
        skipAuthRefresh: true,
      });
    } finally {
      setAuthToken(null, null);
    }
  },

  async logoutAll() {
    try {
      await apiRequest('/auth/logout-all', { method: 'POST', skipAuthRefresh: true });
    } finally {
      setAuthToken(null, null);
    }
  },

  async updatePreferences(prefs) {
    const res = await apiRequest('/auth/me/preferences', {
      method: 'PATCH',
      body: prefs,
    });
    return res.data;
  },

  async changePassword({ currentPassword, newPassword }) {
    const res = await apiRequest('/auth/password/change', {
      method: 'POST',
      body: { currentPassword, newPassword },
    });
    return res.data;
  },

  async forgotPassword(email) {
    const res = await apiRequest('/auth/password/forgot', {
      method: 'POST',
      body: { email },
      skipAuthRefresh: true,
    });
    return res.data;
  },

  async resetPassword({ token, newPassword }) {
    const res = await apiRequest('/auth/password/reset', {
      method: 'POST',
      body: { token, newPassword },
      skipAuthRefresh: true,
    });
    return res.data;
  },
};
