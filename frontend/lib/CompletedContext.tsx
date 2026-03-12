"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

interface CompletedContextType {
  completedIds: Set<string>;
  toggleCompleted: (id: string) => void;
  isCompleted: (id: string) => boolean;
  completedCount: number;
}

const CompletedContext = createContext<CompletedContextType | null>(null);

const STORAGE_KEY = "hiroshima-completed";

export function CompletedProvider({ children }: { children: ReactNode }) {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setCompletedIds(new Set(JSON.parse(stored)));
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(Array.from(completedIds))
      );
    }
  }, [completedIds, loaded]);

  const toggleCompleted = useCallback((id: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const isCompleted = useCallback(
    (id: string) => completedIds.has(id),
    [completedIds]
  );

  return (
    <CompletedContext.Provider
      value={{
        completedIds,
        toggleCompleted,
        isCompleted,
        completedCount: completedIds.size,
      }}
    >
      {children}
    </CompletedContext.Provider>
  );
}

export function useCompleted() {
  const ctx = useContext(CompletedContext);
  if (!ctx)
    throw new Error("useCompleted must be used within CompletedProvider");
  return ctx;
}
