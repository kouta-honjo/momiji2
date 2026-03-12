"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { Course } from "./types";

interface LikeContextType {
  likedIds: Set<string>;
  toggleLike: (id: string) => void;
  addLike: (id: string) => void;
  removeLike: (id: string) => void;
  isLiked: (id: string) => boolean;
  likedCount: number;
}

const LikeContext = createContext<LikeContextType | null>(null);

const STORAGE_KEY = "hiroshima-liked";

export function LikeProvider({ children }: { children: ReactNode }) {
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setLikedIds(new Set(JSON.parse(stored)));
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(likedIds)));
    }
  }, [likedIds, loaded]);

  const addLike = useCallback((id: string) => {
    setLikedIds((prev) => new Set(prev).add(id));
  }, []);

  const removeLike = useCallback((id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const toggleLike = useCallback((id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const isLiked = useCallback((id: string) => likedIds.has(id), [likedIds]);

  return (
    <LikeContext.Provider
      value={{
        likedIds,
        toggleLike,
        addLike,
        removeLike,
        isLiked,
        likedCount: likedIds.size,
      }}
    >
      {children}
    </LikeContext.Provider>
  );
}

export function useLikes() {
  const ctx = useContext(LikeContext);
  if (!ctx) throw new Error("useLikes must be used within LikeProvider");
  return ctx;
}
