import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, setToken } from "@/lib/api";

type Role = "syusik" | "nedomuzh";
export type User = { id: number; login: string; role: Role };

type Ctx = {
  user: User | null;
  login: (login: string, password: string) => Promise<boolean>;
  register: (login: string, password: string, role: Role) => Promise<boolean>;
  logout: () => void;
};

const AuthCtx = createContext<Ctx>(null as any);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // при загрузке — проверяем токен
  useEffect(() => {
    api.me().then(r => setUser(r.user)).catch(() => setUser(null));
  }, []);

  const value = useMemo<Ctx>(() => ({
    user,
    async login(login, password) {
      try {
        const { token, user } = await api.login(login, password);
        setToken(token); setUser(user);
        return true;
      } catch { return false; }
    },
    async register(login, password, role) {
      try {
        const { token, user } = await api.register(login, password, role);
        setToken(token); setUser(user);
        return true;
      } catch { return false; }
    },
    logout() { setToken(null); setUser(null); }
  }), [user]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
