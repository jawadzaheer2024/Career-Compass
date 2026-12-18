"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { UR } from "./ur";

export type Lang = "en" | "ur";
type Vars = Record<string, string | number>;
interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (s: string, vars?: Vars) => string; rtl: boolean }

const KEY = "cc:lang";
const I18nContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (s) => s, rtl: false });

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`)) : s);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "ur" || saved === "en") setLangState(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch {}
  }, []);

  const t = useCallback((s: string, vars?: Vars) => fill(lang === "ur" ? UR[s] ?? s : s, vars), [lang]);
  const value = useMemo(() => ({ lang, setLang, t, rtl: lang === "ur" }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
