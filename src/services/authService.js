const AUTH_SESSION_KEY = 'focusstep_auth_session_v1';

export const ROLE_ROUTES = {
  child: '#/child',
  parent: '#/parent',
  therapist: '#/therapist',
  login: '#/login',
};

export function getDashboardRouteForRole(role) {
  return ROLE_ROUTES[role] || ROLE_ROUTES.login;
}

export function validatePinFormat(pin) {
  const trimmed = String(pin || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your 4-number PIN to sign in.' };
  }
  if (!/^\d{4}$/.test(trimmed)) {
    return { valid: false, error: 'PIN must be 4 numbers (for example: 1234).' };
  }
  return { valid: true, error: null };
}

export function authenticateUser({ accounts, accountId, pin, expectedRole = null }) {
  if (!accountId) {
    return { ok: false, error: 'Please tap your name first.' };
  }
  const formatCheck = validatePinFormat(pin);
  if (!formatCheck.valid) {
    return { ok: false, error: formatCheck.error };
  }

  const account = accounts.find((acc) => acc.id === accountId);
  if (!account) {
    return { ok: false, error: 'We could not find that profile. Please pick another.' };
  }

  if (expectedRole && account.role !== expectedRole) {
    return {
      ok: false,
      error: `Please select the ${account.role} tab to sign in as ${account.name}.`,
    };
  }

  if (account.pin !== String(pin).trim()) {
    return {
      ok: false,
      error: `That PIN does not match ${account.name}. Check the demo PIN list on the right if you need a hint.`,
    };
  }

  return { ok: true, account, error: null };
}

export function canAccessRoleDashboard(user, requiredRole) {
  if (!user) {
    return {
      allowed: false,
      reason: 'Please sign in first to open this page.',
      redirectRoute: ROLE_ROUTES.login,
    };
  }
  if (user.role !== requiredRole) {
    return {
      allowed: false,
      reason: `This page is only for ${requiredRole} accounts. You are signed in as ${user.name} (${user.role}).`,
      redirectRoute: getDashboardRouteForRole(user.role),
    };
  }
  return {
    allowed: true,
    reason: null,
    redirectRoute: getDashboardRouteForRole(user.role),
  };
}

/**
 * Local PIN Auth Adapter (Prototype).
 * Implements the same contract a future Backend API Auth Adapter will fulfill
 * (returning a session object with a token, role, and user metadata).
 */
export const localPinAuthAdapter = {
  async login({ accounts, accountId, pin, expectedRole }) {
    const result = authenticateUser({ accounts, accountId, pin, expectedRole });
    if (!result.ok) {
      return result;
    }

    const session = {
      userId: result.account.id,
      role: result.account.role,
      name: result.account.name,
      avatar: result.account.avatar,
      linkedChildIds: result.account.linkedChildIds,
      token: `local-pin-token-${result.account.id}-${Date.now()}`,
      issuedAt: new Date().toISOString(),
      provider: 'local-pin',
    };

    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
      }
    } catch {
      // Ignore storage quota errors
    }

    return {
      ok: true,
      account: result.account,
      session,
      redirectRoute: getDashboardRouteForRole(result.account.role),
      error: null,
    };
  },

  getStoredSession() {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(AUTH_SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async logout() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },
};

/**
 * Auth service facade: swap `activeAdapter` with a backend API adapter later
 * without changing UI components or role guards.
 */
export const authService = {
  activeAdapter: localPinAuthAdapter,

  loginWithPin(payload) {
    return this.activeAdapter.login(payload);
  },

  getStoredSession() {
    return this.activeAdapter.getStoredSession();
  },

  logout() {
    return this.activeAdapter.logout();
  },

  canAccessRoleDashboard,
  getDashboardRouteForRole,
};
