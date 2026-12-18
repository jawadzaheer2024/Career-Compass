"use client";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({ checked, onCheckedChange, label, className }: { checked: boolean; onCheckedChange: (v: boolean) => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cn("grid size-5 shrink-0 place-items-center rounded-md border-2 transition-all", checked ? "border-transparent bg-primary text-primary-foreground" : "border-input bg-card hover:border-primary", className)}
    >
      {checked && <Check className="size-3.5" strokeWidth={3} />}
    </button>
  );
}
