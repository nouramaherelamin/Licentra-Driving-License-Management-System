/**
 * Centralized HTTP API client for DVLD Egypt Backend (/api/v1).
 * - Sends `credentials: 'include'` for HTTP-only refresh cookies (`dvld_rt_c` / `dvld_rt_s`)
 * - Sends `X-Requested-With: dvld-web` CSRF header required by backend auth endpoints
 * - Keeps access token in memory (never in localStorage) and auto-refreshes once on 401
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');

let accessToken = null;
let activeAudience = null; // 'citizen' | 'staff' | null
let refreshPromise = null;
let onSessionExpired = null;

export function setAuthToken(token, audience = null) {
  accessToken = token || null;
  if (audience !== undefined) {
    activeAudience = audience;
  }
}

export function getAuthToken() {
  return accessToken;
}

export function setActiveAudience(audience) {
  activeAudience = audience || null;
}

export function getActiveAudience() {
  return activeAudience;
}

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function refreshAccessToken(audienceHint = null) {
  if (refreshPromise) return refreshPromise;

  const audience = audienceHint || activeAudience;
  const query = audience ? `?audience=${encodeURIComponent(audience)}` : '';

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh${query}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'dvld-web',
        },
        body: JSON.stringify(audience ? { audience } : {}),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        accessToken = null;
        return null;
      }

      const data = payload.data || {};
      accessToken = data.accessToken || null;
      if (data.user?.accountType) {
        activeAudience = data.user.accountType;
      }
      return data;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest(
  path,
  {
    method = 'GET',
    body = undefined,
    params = undefined,
    headers = {},
    idempotencyKey = undefined,
    skipAuthRefresh = false,
    isFormData = false,
  } = {}
) {
  let url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

  if (params && typeof params === 'object') {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        qs.set(key, String(value));
      }
    }
    const qsStr = qs.toString();
    if (qsStr) url += (url.includes('?') ? '&' : '?') + qsStr;
  }

  const buildHeaders = () => {
    const h = {
      'X-Requested-With': 'dvld-web',
      'Accept-Language': 'en',
      ...headers,
    };
    if (!isFormData && body !== undefined && !h['Content-Type']) {
      h['Content-Type'] = 'application/json';
    }
    if (accessToken) {
      h.Authorization = `Bearer ${accessToken}`;
    }
    if (idempotencyKey) {
      h['Idempotency-Key'] = idempotencyKey;
    }
    return h;
  };

  const doFetch = () =>
    fetch(url, {
      method,
      credentials: 'include',
      headers: buildHeaders(),
      body:
        body === undefined
          ? undefined
          : isFormData
          ? body
          : JSON.stringify(body),
    });

  let res = await doFetch();

  // Attempt single silent refresh on 401 for authenticated calls
  if (res.status === 401 && !skipAuthRefresh && !path.includes('/auth/refresh') && !path.includes('/auth/citizen/login') && !path.includes('/auth/staff/login')) {
    const refreshed = await refreshAccessToken();
    if (refreshed?.accessToken) {
      res = await doFetch();
    } else if (onSessionExpired) {
      onSessionExpired();
    }
  }

  const payload = await res.json().catch(() => null);

  if (!res.ok || payload?.success === false) {
    const errObj = payload?.error || {};
    let msg = errObj.message || `Request failed with status ${res.status}`;
    if (Array.isArray(errObj.details) && errObj.details.length > 0) {
      const firstDetail = errObj.details[0];
      if (firstDetail?.message) {
        msg = `${msg}: ${firstDetail.path ? `${firstDetail.path} — ` : ''}${firstDetail.message}`;
      }
    }
    throw new ApiError(msg, {
      status: res.status,
      code: errObj.code || 'API_ERROR',
      details: errObj.details || null,
    });
  }

  return payload;
}

export function getPublicFileUrl(fileId) {
  if (!fileId) return '';
  if (String(fileId).startsWith('http') || String(fileId).startsWith('/assets/')) return fileId;
  return `${API_BASE}/public/files/${fileId}`;
}

export function getProtectedFileUrl(fileId) {
  if (!fileId) return '';
  return `${API_BASE}/files/${fileId}`;
}
