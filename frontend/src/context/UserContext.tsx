"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DEMO_USERS } from "@/data/demoUsers";
import { CreateUserRequest, DemoUser } from "@/types/fraud";

const STORAGE_KEY = "khatulistiwapay_active_user";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * [EN] Shape of the active user session context including SQLite-backed user list.
 * [ID] Struktur state untuk context sesi pengguna aktif beserta daftar user dari SQLite.
 */
interface UserContextValue {
  users: DemoUser[];
  currentUser: DemoUser | null;
  isHydrated: boolean;
  selectUser: (userId: string) => void;
  createUser: (payload: CreateUserRequest) => Promise<DemoUser>;
  logout: () => void;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

/**
 * [EN] Context provider managing demo/custom personas from SQLite and active session in localStorage.
 * [ID] Provider context yang mengelola persona demo/kustom dari SQLite serta sesi aktif di localStorage.
 */
export function UserProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<DemoUser[]>(DEMO_USERS);
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      let loadedUsers: DemoUser[] = DEMO_USERS;
      try {
        const res = await fetch(`${API_BASE_URL}/api/users`);
        if (res.ok) {
          const data: DemoUser[] = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            loadedUsers = data;
          }
        }
      } catch {
        // [EN] Keep fallback DEMO_USERS when API is unreachable / [ID] Gunakan DEMO_USERS cadangan saat API tidak terjangkau
      }

      if (!active) return;
      setUsers(loadedUsers);

      try {
        const savedId = window.localStorage.getItem(STORAGE_KEY);
        if (savedId) {
          const found = loadedUsers.find((u) => u.id === savedId) ?? null;
          setCurrentUser(found);
        }
      } catch {
        // [EN] Ignore storage access errors / [ID] Abaikan error akses localStorage
      } finally {
        if (active) setIsHydrated(true);
      }
    };

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  /**
   * [EN] Set active user by ID and persist to localStorage.
   * [ID] Menetapkan pengguna aktif berdasarkan ID dan menyimpannya ke localStorage.
   */
  const selectUser = (userId: string) => {
    const found = users.find((u) => u.id === userId) ?? null;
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
   * [EN] Create a new custom user via POST /api/users (SQLite), select it, and update state.
   * [ID] Membuat user kustom baru melalui POST /api/users (SQLite), langsung memilihnya, dan memperbarui state.
   */
  const createUser = async (payload: CreateUserRequest): Promise<DemoUser> => {
    const res = await fetch(`${API_BASE_URL}/api/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`Gagal menyimpan nasabah baru (HTTP ${res.status})`);
    }
    const created: DemoUser = await res.json();
    setUsers((prev) => [...prev, created]);
    setCurrentUser(created);
    try {
      window.localStorage.setItem(STORAGE_KEY, created.id);
    } catch {
      // [EN] Ignore storage access errors / [ID] Abaikan error akses localStorage
    }
    return created;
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
    <UserContext.Provider value={{ users, currentUser, isHydrated, selectUser, createUser, logout }}>
      {children}
    </UserContext.Provider>
  );
}

/**
 * [EN] React hook to access current demo/custom user session and user management actions.
 * [ID] Hook React untuk mengakses sesi pengguna aktif beserta aksi pengelolaan user.
 */
export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser harus digunakan di dalam UserProvider");
  }
  return ctx;
}
