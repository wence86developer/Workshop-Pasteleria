/**
 * AuthContext
 *
 * Manages admin/staff authentication state, JWT persistence in localStorage,
 * and role-based permission checks (`hasRole`).
 *
 * User Account & Password Changes:
 * - Passwords and account details (name, email, role, active status) are edited
 *   in `UsersPage.tsx` (`/admin/users`), which calls `PUT /api/users/:id`.
 * - Note: If a logged-in user's role or active status is changed by an admin,
 *   the updated profile takes effect on their next login or `/api/auth/me` refresh.
 */
import React, { createContext, useContext, useEffect, useState } from "react";
import { AdminUser, UserRole } from "../types";
import {
  fetchCurrentUser,
  loginAdmin,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  verifyRecoveryCode,
} from "../services/adminApi";

interface AuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithRecoveryCode: (email: string, code: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AdminUser | null>(() => {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (!saved) return null;
    try {
      return JSON.parse(saved) as AdminUser;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    fetchCurrentUser()
      .then((u) => {
        setUser(u);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(u));
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  /** Authenticates against `/api/auth/login` and persists JWT + user profile. */
  const login = async (email: string, password: string) => {
    const data = await loginAdmin(email, password);
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
    setUser(data.user);
  };

  /**
   * Authenticates using a 6-digit email recovery code (`/api/auth/verify-recovery-code`)
   * and persists the returned JWT + user profile so the user can access `/admin/settings`.
   */
  const loginWithRecoveryCode = async (email: string, code: string) => {
    const data = await verifyRecoveryCode(email, code);
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
    setUser(data.user);
  };

  /** Clears stored JWT and user profile, signing the user out. */
  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  };

  /** Checks whether the current user's role is included in the allowed list. */
  const hasRole = (...roles: UserRole[]) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, loginWithRecoveryCode, logout, hasRole }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
