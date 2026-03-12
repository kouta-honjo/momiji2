"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { UserProfile } from "./types";

interface UserContextType {
  userProfile: UserProfile | null;
  setUserProfile: (profile: UserProfile) => void;
  clearProfile: () => void;
  isRegistered: boolean;
}

const UserContext = createContext<UserContextType | null>(null);

const STORAGE_KEY = "hiroshima-user";

export function UserProvider({ children }: { children: ReactNode }) {
  const [userProfile, setProfileState] = useState<UserProfile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setProfileState(JSON.parse(stored));
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      if (userProfile) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userProfile));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, [userProfile, loaded]);

  const setUserProfile = useCallback((profile: UserProfile) => {
    setProfileState(profile);
  }, []);

  const clearProfile = useCallback(() => {
    setProfileState(null);
  }, []);

  if (!loaded) return null;

  return (
    <UserContext.Provider
      value={{
        userProfile,
        setUserProfile,
        clearProfile,
        isRegistered: userProfile !== null,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
