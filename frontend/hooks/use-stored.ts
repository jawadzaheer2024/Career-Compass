"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * localStorage-backed state that is SSR-safe: renders `initial` on the server and first
 * client pass, then hydrates. `ready` flips true once the stored value has been read.
 */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      /* corrupted or unavailable storage: fall back to initial */
    }
    setReady(true);
  }, [key]);

  const update = useCallback((next: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      try {
        window.localStorage.setItem(keyRef.current, JSON.stringify(resolved));
      } catch {
        /* storage full / private mode: keep in memory only */
      }
      return resolved;
    });
  }, []);

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(keyRef.current);
    } catch {}
    setValue(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [value, update, ready, clear] as const;
}

export const KEYS = {
  assessment: "cc:assessment",
  analysis: "cc:analysis",
  roadmaps: "cc:roadmaps",
  progress: "cc:progress",
  chat: "cc:chat",
  whatif: "cc:whatif",
} as const;

export interface AssessmentStore {
  answers: import("@/types").Answers;
  step: number;
  submitted: boolean;
  updatedAt?: string;
}
export const EMPTY_ASSESSMENT: AssessmentStore = { answers: {}, step: 0, submitted: false };

export interface AnalysisStore {
  analysis: import("@/types").CareerAnalysis | null;
  /** Fingerprint of the answers the analysis was generated from. */
  fingerprint: string;
}
export const EMPTY_ANALYSIS: AnalysisStore = { analysis: null, fingerprint: "" };

export const fingerprint = (a: unknown) => {
  const s = JSON.stringify(a);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return String(h);
};
