"use client";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useI18n();
  const opt = (l: "en" | "ur", label: string) => (
    <button type="button" role="radio" aria-checked={lang === l} onClick={() => setLang(l)} lang={l} className={cn("rounded-md px-2.5 py-1 text-xs font-semibold transition-colors", lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
      {label}
    </button>
  );
  return (
    <div role="radiogroup" aria-label="Language" dir="ltr" className={cn("flex items-center gap-0.5 rounded-lg border bg-card p-0.5", className)}>
      {opt("en", "EN")}{opt("ur", "اردو")}
    </div>
  );
}
