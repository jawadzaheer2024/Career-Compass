"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function ScoreRing({ value, size = 88, stroke = 7, className, label = "Compatibility" }: { value: number; size?: number; stroke?: number; className?: string; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div dir="ltr" className={cn("relative grid shrink-0 place-items-center", className)} style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value}/100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--gold)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 1, ease: "easeOut", delay: 0.1 }} />
      </svg>
      <span className="absolute font-display font-semibold tabular-nums" style={{ fontSize: size * 0.3 }}>{value}<span className="text-[0.5em] text-muted-foreground">%</span></span>
    </div>
  );
}
