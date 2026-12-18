"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LogoMark } from "./logo";

/**
 * Honest loading UI: the bar is indeterminate and nothing is ticked off, because we
 * can't observe the AI's internal progress. The rotating line only describes the work
 * the AI has been asked to do.
 */
export function LoadingScreen({ title, lines, hint }: { title: string; lines: string[]; hint?: string }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % lines.length), 2600);
    return () => clearInterval(id);
  }, [lines.length]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 py-16 text-center" role="status" aria-live="polite">
      <div className="relative grid size-24 place-items-center">
        <motion.span className="absolute inset-0 rounded-full border border-gold/50" animate={{ scale: [1, 1.4], opacity: [0.8, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }} />
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }}><LogoMark className="size-14" /></motion.div>
      </div>
      <h1 className="mt-8 text-2xl">{t(title)}</h1>
      <div className="mt-3 h-7 text-muted-foreground">
        <AnimatePresence mode="wait">
          <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>{t(lines[i])}…</motion.p>
        </AnimatePresence>
      </div>
      <div className="mt-8 h-1 w-64 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <motion.div className="h-full w-1/3 rounded-full bg-gold" animate={{ x: ["-100%", "300%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />
      </div>
      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> {hint === undefined ? t("This usually takes 10–40 seconds. Please keep this tab open.") : hint}</p>
    </div>
  );
}
