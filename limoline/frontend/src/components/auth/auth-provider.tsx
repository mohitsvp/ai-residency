"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ApiError, api } from "@/lib/api";

export type User = { id: string; name: string; email: string };
type Status = "loading" | "authed" | "guest";

type AuthContextValue = {
  user: User | null;
  status: Status;
  login: (email: string, password: string) => Promise<User>;
  signup: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");

  // The token lives in an HttpOnly cookie, so JS can't read it. Ask the backend to validate it.
  const refresh = useCallback(async () => {
    try {
      const me = await api<User>("/auth/me");
      setUser(me);
      setStatus("authed");
    } catch (e) {
      setUser(null);
      // Network failure shouldn't be treated as "logged out" forever, but we have nothing better to show.
      setStatus("guest");
      if (!(e instanceof ApiError)) console.warn("auth check failed", e);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    // Back/forward cache can restore a page with stale auth state; re-validate when that happens.
    const onShow = (e: PageTransitionEvent) => e.persisted && void refresh();
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [refresh]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      async login(email, password) {
        const u = await api<User>("/auth/login", { method: "POST", json: { email, password } });
        setUser(u);
        setStatus("authed");
        return u;
      },
      async signup(name, email, password) {
        const u = await api<User>("/auth/signup", { method: "POST", json: { name, email, password } });
        setUser(u);
        setStatus("authed");
        return u;
      },
      async logout() {
        try {
          await api("/auth/logout", { method: "POST" }); // server clears the cookie
        } finally {
          setUser(null);
          setStatus("guest");
        }
      },
    }),
    [user, status],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
