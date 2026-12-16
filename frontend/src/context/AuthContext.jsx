import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService.js';
import { setAuthToken, setSessionExpiredHandler } from '../services/apiClient.js';
import { formatPersonName, getLocalized } from '../utils/formatters.js';

export const AuthContext = createContext(null);

function normalizeUser(raw) {
  if (!raw) return null;
  const accountType = raw.accountType || (raw.role === 'admin' ? 'staff' : 'citizen');
  const fullName =
    getLocalized(raw.fullName) ||
    formatPersonName(raw.person || raw) ||
    raw.username ||
    raw.email ||
    'User';
  const permissions = Array.isArray(raw.permissions) ? raw.permissions : [];
  const roles = Array.isArray(raw.roles) ? raw.roles : [];
  return {
    ...raw,
    accountType,
    isStaff: accountType === 'staff',
    isCitizen: accountType === 'citizen',
    role: accountType === 'staff' ? 'admin' : 'citizen',
    fullName,
    nationalId: raw.nationalId || raw.person?.nationalId || '',
    email: raw.email || raw.person?.email || '',
    phone: raw.phone || raw.person?.phone || '',
    permissions,
    roles,
  };
}

const SESSION_HINT_KEY = 'licentra_session_hint';

function readSessionHint() {
  try {
    return localStorage.getItem(SESSION_HINT_KEY);
  } catch {
    return null;
  }
}

function writeSessionHint(value) {
  try {
    if (value) localStorage.setItem(SESSION_HINT_KEY, value);
    else localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    setAuthToken(null, null);
    writeSessionHint(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(clearSession);
    return () => setSessionExpiredHandler(null);
  }, [clearSession]);

  // Silent session restoration via HTTP-only refresh cookie when a session hint or protected route is active
  useEffect(() => {
    let active = true;
    (async () => {
      const path = window.location.pathname;
      const isAdminRoute = path.startsWith('/admin');
      const isUserRoute = path.startsWith('/user');
      const hint = readSessionHint();

      if (!hint && !isAdminRoute && !isUserRoute) {
        if (active) setLoading(false);
        return;
      }

      try {
        const preferredAudience = isAdminRoute ? 'staff' : hint || null;
        const refreshed = await authService.refresh(preferredAudience);
        if (!active) return;
        if (refreshed?.user) {
          const normalized = normalizeUser(refreshed.user);
          writeSessionHint(normalized.accountType);
          setUser(normalized);
        } else {
          writeSessionHint(null);
          setUser(null);
        }
      } catch {
        if (active) {
          writeSessionHint(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loginCitizen = useCallback(async ({ nationalId, password }) => {
    const data = await authService.loginCitizen({ nationalId, password });
    const normalized = normalizeUser(data.user);
    writeSessionHint('citizen');
    setUser(normalized);
    return normalized;
  }, []);

  const loginStaff = useCallback(async ({ username, password }) => {
    const data = await authService.loginStaff({ username, password });
    const normalized = normalizeUser(data.user);
    writeSessionHint('staff');
    setUser(normalized);
    return normalized;
  }, []);

  const registerCitizen = useCallback(async (payload) => {
    const data = await authService.registerCitizen(payload);
    const normalized = normalizeUser(data.user);
    writeSessionHint('citizen');
    setUser(normalized);
    return normalized;
  }, []);

  const refreshProfile = useCallback(async () => {
    const me = await authService.getMe();
    const normalized = normalizeUser(me);
    setUser(normalized);
    return normalized;
  }, []);

  const logout = useCallback(async () => {
    const audience = user?.accountType || readSessionHint() || null;
    writeSessionHint(null);
    await authService.logout(audience);
    setUser(null);
  }, [user]);

  const hasPermission = useCallback(
    (permission) => {
      if (!user || !user.isStaff) return false;
      if (!permission) return true;
      if (user.permissions.includes('*')) return true;
      return user.permissions.includes(permission);
    },
    [user]
  );

  const hasAnyPermission = useCallback(
    (permissions = []) => {
      if (!user || !user.isStaff) return false;
      if (!permissions.length) return true;
      return permissions.some((p) => hasPermission(p));
    },
    [user, hasPermission]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: Boolean(user?.isStaff),
      isStaff: Boolean(user?.isStaff),
      isCitizen: Boolean(user?.isCitizen),
      loginCitizen,
      loginStaff,
      registerCitizen,
      refreshProfile,
      logout,
      hasPermission,
      hasAnyPermission,
    }),
    [
      user,
      loading,
      loginCitizen,
      loginStaff,
      registerCitizen,
      refreshProfile,
      logout,
      hasPermission,
      hasAnyPermission,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
