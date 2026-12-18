"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

type Opts = { title?: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean };
type Ask = (o: Opts) => Promise<boolean>;
const Ctx = createContext<Ask>(async () => false);
export const useConfirm = () => useContext(Ctx);

/** Branded replacement for window.confirm: promise-based, keyboard accessible, RTL-aware. */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<(Opts & { resolve: (v: boolean) => void }) | null>(null);
  const okRef = useRef<HTMLButtonElement>(null);
  const prev = useRef<Element | null>(null);

  const ask = useCallback<Ask>((o) => new Promise<boolean>((resolve) => { prev.current = document.activeElement; setOpen({ ...o, resolve }); }), []);
  const close = useCallback((v: boolean) => { setOpen((cur) => { cur?.resolve(v); return null; }); (prev.current as HTMLElement | null)?.focus?.(); }, []);

  useEffect(() => {
    if (!open) return;
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false);
      if (e.key === "Tab") { // keep focus inside the dialog
        const els = document.querySelectorAll<HTMLElement>("[data-confirm] button");
        if (!els.length) return;
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const Icon = open?.danger ? AlertTriangle : HelpCircle;
  return (
    <Ctx.Provider value={ask}>
      {children}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[200] grid place-items-center bg-[#1a0b3d]/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
            <motion.div data-confirm role="alertdialog" aria-modal="true" aria-labelledby="cf-title" aria-describedby="cf-msg" initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.97 }} transition={{ type: "spring", stiffness: 380, damping: 30 }} className="w-full max-w-md rounded-3xl border bg-card p-7 text-start shadow-[0_30px_80px_-20px_rgb(60_20_140/0.5)]">
              <div className={`grid size-12 place-items-center rounded-2xl ${open.danger ? "bg-destructive/10 text-destructive" : "bg-accent-soft text-primary"}`}><Icon className="size-6" /></div>
              <h2 id="cf-title" className="mt-5 text-xl font-extrabold">{t(open.title ?? "Please confirm")}</h2>
              <p id="cf-msg" className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(open.message)}</p>
              <div className="mt-7 flex flex-wrap justify-end gap-3">
                <Button variant="outline" onClick={() => close(false)}>{t(open.cancelLabel ?? "Cancel")}</Button>
                <Button ref={okRef} onClick={() => close(true)} className={open.danger ? "bg-destructive shadow-none hover:brightness-110" : ""}>{t(open.confirmLabel ?? "Confirm")}</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
