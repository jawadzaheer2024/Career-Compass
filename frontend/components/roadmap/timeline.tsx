"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Check, ChevronDown, ExternalLink, Target, Clock, Trophy } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { LearningResource, Roadmap } from "@/types";

const COST_VARIANT = { Free: "success", Freemium: "default", Paid: "warning", Varies: "muted" } as const;

function Resource({ r }: { r: LearningResource }) {
  const { t } = useI18n();
  const inner = (
    <>
      <span className="min-w-0"><span className="block truncate text-sm font-medium">{r.name}</span><span className="block truncate text-xs text-muted-foreground">{[r.kind, r.provider].filter(Boolean).join(" · ")}</span></span>
      <span className="flex shrink-0 items-center gap-1.5"><Badge variant={COST_VARIANT[r.cost]}>{t(r.cost)}</Badge>{r.url && <ExternalLink className="size-3.5 text-muted-foreground" />}</span>
    </>
  );
  const cls = "flex items-center justify-between gap-3 rounded-xl border bg-background px-3.5 py-2.5";
  return r.url ? (
    <a href={r.url} target="_blank" rel="noopener noreferrer" className={cn(cls, "transition-colors hover:border-primary/50")} title={t("Opens the provider's website. Search there for this resource.")}>{inner}</a>
  ) : <div className={cls}>{inner}</div>;
}

export function RoadmapTimeline({ roadmap, done, onToggle }: { roadmap: Roadmap; done: string[]; onToggle: (key: string) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const total = roadmap.phases.reduce((n, p) => n + p.tasks.length, 0);
  const completed = roadmap.phases.reduce((n, p, pi) => n + p.tasks.filter((_, ti) => done.includes(`${pi}-${ti}`)).length, 0);
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const toggle = (i: number) => setOpen((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n; });
  const allOpen = open.size === roadmap.phases.length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{t("Your action plan")}</p>
            <p className="mt-1 text-sm">{roadmap.summary}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {roadmap.total_duration && <Badge variant="muted"><Clock className="size-3" /> {roadmap.total_duration}</Badge>}
              {roadmap.tailored_to && <Badge variant="muted"><Target className="size-3" /> {roadmap.tailored_to}</Badge>}
            </div>
          </div>
          <div className="text-right"><p className="font-display text-3xl font-bold">{pct}%</p><p className="text-xs text-muted-foreground">{t("{done} of {total} tasks", { done: completed, total })}</p></div>
        </div>
        <Progress value={pct} label="Roadmap progress" className="mt-4" />
        {completed === 0 && <p className="mt-3 text-xs text-muted-foreground">{t("Tick tasks as you complete them. Progress is saved on this device.")}</p>}
        {pct === 100 && <p className="mt-3 flex items-center gap-2 text-sm font-medium text-success"><Trophy className="size-4" /> {t("Roadmap complete. Great work!")}</p>}
      </div>

      <div className="flex justify-end"><Button variant="ghost" size="sm" onClick={() => setOpen(allOpen ? new Set() : new Set(roadmap.phases.keys()))}>{allOpen ? t("Collapse all") : t("Expand all")}</Button></div>

      <ol className="relative space-y-4 before:absolute before:bottom-6 before:start-[19px] before:top-6 before:w-px before:bg-border sm:before:start-[23px]">
        {roadmap.phases.map((p, pi) => {
          const isOpen = open.has(pi);
          const pDone = p.tasks.filter((_, ti) => done.includes(`${pi}-${ti}`)).length;
          const complete = pDone === p.tasks.length;
          return (
            <motion.li key={pi} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: pi * 0.07 }} className="relative flex gap-3 sm:gap-4">
              <span className={cn("relative z-10 grid size-10 shrink-0 place-items-center rounded-full border-2 font-display text-sm font-bold sm:size-12", complete ? "border-transparent bg-success text-white" : "border-gold bg-card text-foreground")}>
                {complete ? <Check className="size-5" /> : p.phase_number}
              </span>
              <div className="min-w-0 flex-1 rounded-xl border bg-card shadow-soft">
                <button type="button" aria-expanded={isOpen} aria-controls={`phase-${pi}`} onClick={() => toggle(pi)} className="flex w-full items-start justify-between gap-3 p-4 text-start sm:p-5">
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("Phase")} {p.phase_number}{p.duration && ` · ${p.duration}`}</span>
                    <span className="mt-0.5 block text-lg font-semibold">{p.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{t("{done}/{total} tasks done", { done: pDone, total: p.tasks.length })}</span>
                  </span>
                  <ChevronDown className={cn("mt-2 size-5 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div id={`phase-${pi}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                      <div className="space-y-5 border-t px-4 pb-5 pt-4 sm:px-5">
                        {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
                        <div>
                          <h4 className="text-sm font-semibold">{t("Tasks")}</h4>
                          <ul className="mt-2 space-y-2">
                            {p.tasks.map((tk, ti) => {
                              const key = `${pi}-${ti}`; const checked = done.includes(key);
                              return (
                                <li key={key} className="flex items-start gap-3">
                                  <Checkbox checked={checked} onCheckedChange={() => onToggle(key)} label={tk} className="mt-0.5" />
                                  <span className={cn("text-sm transition-colors", checked && "text-muted-foreground line-through")}>{tk}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                        {p.outcomes.length > 0 && (
                          <div>
                            <h4 className="flex items-center gap-1.5 text-sm font-semibold"><Award className="size-4 text-primary" /> {t("Expected outcomes")}</h4>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{p.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
                          </div>
                        )}
                        {p.resources.length > 0 && (
                          <div>
                            <h4 className="text-sm font-semibold">{t("Recommended resources")}</h4>
                            <div className="mt-2 grid gap-2 sm:grid-cols-2">{p.resources.map((r, i) => <Resource key={i} r={r} />)}</div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.li>
          );
        })}
      </ol>
      {roadmap.notes.length > 0 && (
        <div className="rounded-xl border bg-muted/50 p-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{t("Good to know")}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">{roadmap.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t("Resource links go to the provider's home page only. Course names and requirements are AI-suggested, so verify details on the provider's or institution's site.")}</p>
    </div>
  );
}
