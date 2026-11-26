"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DEMO_USERS } from "@/data/demoUsers";
import { DemoUser } from "@/types/fraud";

const STORAGE_KEY = "khatulistiwapay_active_user";

/**
 * [EN] Shape of the active user session context.
 * [ID] Struktur state untuk context sesi pengguna aktif.
 */
interface UserContextValue {
  currentUser: DemoUser | null;
  isHydrated: boolean;
  selectUser: (userId: string) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

/**
 * [EN] Context provider managing active demo persona persistence in localStorage.
 * [ID] Provider context yang mengelola persistensi persona demo aktif di localStorage.
 */
export function UserProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedId = window.localStorage.getItem(STORAGE_KEY);
      if (savedId) {
        const found = DEMO_USERS.find((u) => u.id === savedId) ?? null;
        setCurrentUser(found);
      }
    } catch {
      // [EN] Ignore storage access errors / [ID] Abaikan error akses localStorage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  /**
   * [EN] Set active user by ID and persist to localStorage.
   * [ID] Menetapkan pengguna aktif berdasarkan ID dan menyimpannya ke localStorage.
   */
  const selectUser = (userId: string) => {
    const found = DEMO_USERS.find((u) => u.id === userId) ?? null;
    setCurrentUser(found);
    try {
      if (found) {
        window.localStorage.setItem(STORAGE_KEY, found.id);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // [EN] Ignore storage access errors / [ID] Abaikan error akses localStorage
    }
  };

  /**
   * [EN] Clear active user session from state and localStorage.
   * [ID] Menghapus sesi pengguna aktif dari state dan localStorage.
   */
  const logout = () => {
    setCurrentUser(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // [EN] Ignore storage access errors / [ID] Abaikan error akses localStorage
    }
  };

  return (
    <UserContext.Provider value={{ currentUser, isHydrated, selectUser, logout }}>
      {children}
    </UserContext.Provider>
  );
}

/**
 * [EN] React hook to access current demo user session and auth actions.
 * [ID] Hook React untuk mengakses sesi pengguna demo aktif beserta aksi login/logout.
 */
export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser harus digunakan di dalam UserProvider");
  }
  return ctx;
}
