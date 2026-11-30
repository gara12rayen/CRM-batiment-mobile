import type { ReactNode } from "react";
import { useAccess } from "@/features/access/AccessProvider";
import type { SessionUser } from "@/features/auth/models/auth.types";
import { logout } from "@/features/auth/services/logoutService";

/**
 * Compatibility layer (fusion main + partie 2-3): the screens of parts 2 and 3 call useAuth().
 * The session now has ONE source: AccessProvider (main) + sessionService / tokenRefresh
 * (long session, silent reconnection). useAuth() only reads it.
 */
type AuthContextType = {
  user: SessionUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
};

/** Kept so that old imports still compile: the real provider is AccessProvider (app/_layout.tsx). */
export function AuthProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useAuth(): AuthContextType {
  const { ready, user, refresh } = useAccess();
  return {
    user,
    isLoading: !ready,
    isAuthenticated: user !== null,
    refreshUser: refresh,
    signOut: logout,
  };
}
