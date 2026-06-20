"use client";
import { useState, useEffect, createContext, useContext } from "react";

export type User = {
  id: string;
  email: string;
  role: "PATIENT" | "DOCTOR" | "PHARMACY" | "ADMIN";
  fullName: string;
  isVerified: boolean;
  avatarUrl?: string | null;
  phone?: string | null;
};

const AuthCtx = createContext<{ user: User | null; loading: boolean; refresh: () => void }>({
  user: null,
  loading: true,
  refresh: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const r = await fetch("/api/auth/me");
      if (r.ok) setUser(await r.json());
      else setUser(null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  return <AuthCtx.Provider value={{ user, loading, refresh }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
