"use client";
import { Check, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { Input, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { optLabel, optValue, resolveOptions, type Question } from "@/lib/questions";
import type { Answers } from "@/types";

interface Props {
  q: Question;
  answers: Answers;
  error?: string;
  index: number;
  onChange: (key: Question["key"], value: unknown) => void;
}

const chip = "rounded-full border-2 bg-background px-4 py-2.5 text-sm font-medium transition-colors hover:border-primary/60";
const on = "border-primary bg-accent-soft text-primary";

export function QuestionField({ q, answers, error, index, onChange }: Props) {
  const { t } = useI18n();
  const id = `q-${q.key}`;
  const required = "required" in q && q.required;
  const labelled = q.kind === "text" || q.kind === "textarea" || q.kind === "select";
  return (
    <fieldset className="space-y-3" aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="flex items-baseline gap-2 text-[0.95rem] font-semibold">
        <span className="font-display text-sm text-gold">{index}.</span>
        <label htmlFor={labelled ? id : undefined}>{t(q.label)}</label>
        {required ? <span className="text-xs font-normal text-destructive" aria-label={t("required")}>*</span> : <span className="text-xs font-normal text-muted-foreground">{t("optional")}</span>}
      </legend>
      <Body {...{ q, answers, onChange, id, error, index }} />
      {error && <motion.p id={`${id}-err`} role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-sm font-medium text-destructive">{t(error)}</motion.p>}
    </fieldset>
  );
}

function Body({ q, answers, onChange, id, error }: Props & { id: string }) {
  const { t } = useI18n();
  const val = answers[q.key];
  switch (q.kind) {
    case "single": {
      const opts = resolveOptions(q, answers);
      const cards = q.layout === "cards";
      return (
        <div role="radiogroup" aria-label={t(q.label)} className={cn(cards ? "grid gap-3 sm:grid-cols-2" : "flex flex-wrap gap-2.5")}>
          {opts.map((o) => {
            const v = optValue(o);
            const sel = val === v;
            const hint = typeof o === "object" ? o.hint : undefined;
            return (
              <button key={v} type="button" role="radio" aria-checked={sel} onClick={() => onChange(q.key, v)} className={cn(cards ? "flex items-start gap-3 rounded-2xl border-2 bg-background p-4 text-start transition-colors hover:border-primary/60" : chip, sel && on)}>
                {cards ? (
                  <>
                    <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2", sel ? "border-primary bg-primary text-primary-foreground" : "border-input")}>{sel && <Check className="size-3" strokeWidth={3} />}</span>
                    <span><span className="block text-sm font-semibold">{t(optLabel(o))}</span>{hint && <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{t(hint)}</span>}</span>
                  </>
                ) : t(optLabel(o))}
              </button>
            );
          })}
        </div>
      );
    }
    case "multi": {
      const opts = resolveOptions(q, answers);
      const selected = (val as string[] | undefined) ?? [];
      const max = q.max;
      return (
        <div>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label={t(q.label)}>
            {opts.map((o) => {
              const v = optValue(o);
              const sel = selected.includes(v);
              const locked = !sel && max !== undefined && selected.length >= max;
              return (
                <button key={v} type="button" aria-pressed={sel} disabled={locked} onClick={() => onChange(q.key, sel ? selected.filter((x) => x !== v) : [...selected, v])} className={cn(chip, "inline-flex items-center gap-1.5", sel && on, locked && "cursor-not-allowed opacity-40 hover:border-border")}>
                  {sel && <Check className="size-3.5" strokeWidth={3} />}{t(optLabel(o))}
                </button>
              );
            })}
          </div>
          {max !== undefined && <p className="mt-2.5 text-xs text-muted-foreground" aria-live="polite">{t("{n} of {max} selected", { n: selected.length, max })}{selected.length >= max ? ` · ${t("deselect one to change")}` : ""}</p>}
        </div>
      );
    }
    case "scale": {
      const v = (val as number | undefined) ?? 0;
      return (
        <div role="radiogroup" aria-label={t(q.label)}>
          <div className="flex items-center gap-2" dir="ltr">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={v === n} aria-label={`${n}/5`} onClick={() => onChange(q.key, n)} className={cn("h-11 flex-1 rounded-xl border-2 text-sm font-semibold transition-colors hover:border-primary/60", v === n ? "border-primary bg-primary text-primary-foreground" : "bg-background")}>{n}</button>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between gap-4 text-xs text-muted-foreground"><span>{t(q.low)}</span><span className="text-end">{t(q.high)}</span></div>
        </div>
      );
    }
    case "select":
      return (
        <div className="relative">
          <select id={id} value={(val as string) ?? ""} aria-invalid={!!error} onChange={(e) => onChange(q.key, e.target.value)} className={cn("h-11 w-full appearance-none rounded-xl border-2 border-input bg-card px-4 pe-10 text-sm transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/15 aria-[invalid=true]:border-destructive", !val && "text-muted-foreground/80")}>
            <option value="">{t(q.placeholder ?? "Select…")}</option>
            {q.options.map((o) => <option key={o} value={o}>{t(o)}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      );
    case "text":
      return <Input id={id} value={(val as string) ?? ""} maxLength={q.key === "name" ? 60 : 120} placeholder={q.placeholder ? t(q.placeholder) : undefined} aria-invalid={!!error} onChange={(e) => onChange(q.key, e.target.value)} autoComplete="off" />;
    case "textarea":
      return <Textarea id={id} value={(val as string) ?? ""} maxLength={1000} placeholder={q.placeholder ? t(q.placeholder) : undefined} aria-invalid={!!error} onChange={(e) => onChange(q.key, e.target.value)} />;
  }
}
