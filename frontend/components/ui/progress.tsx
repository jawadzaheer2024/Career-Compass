"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Progress({ value, className, label }: { value: number; className?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} aria-label={label} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <motion.div className="h-full rounded-full bg-gold" initial={false} animate={{ width: `${v}%` }} transition={{ type: "spring", stiffness: 120, damping: 24 }} />
    </div>
  );
}
