"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Award, Check, Globe2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ApiError, scholarshipMatch } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Answers, ApiErrorInfo, ScholarshipResult } from "@/types";

const LEVEL: Record<string, string> = { bachelors: "Bachelor's", masters: "Master's", phd: "PhD" };

/** Rule-based scholarship matches from the curated directory, plus optional live results. */
export function ScholarshipPanel({ answers, compact = false }: { answers: Answers; compact?: boolean }) {
  const { t, lang } = useI18n();
  const [data, setData] = useState<ScholarshipResult | null>(null);
  const [err, setErr] = useState<ApiErrorInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify([answers.education_level, answers.edu_pathway, answers.country, answers.study_abroad, answers.destinations, answers.scholarship, answers.favorite_subjects, lang]);

  useEffect(() => {
    let off = false;
    setLoading(true); setErr(null);
    scholarshipMatch(answers, lang)
      .then((d) => !off && setData(d))
      .catch((e) => !off && setErr(e instanceof ApiError ? e.info : { code: "unknown", message: "Something unexpected happened.", retryable: true }))
      .finally(() => !off && setLoading(false));
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (loading && !data) return <div role="status" className="flex items-center gap-3 rounded-2xl border bg-card p-5 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> {t("Finding scholarships for you")}…</div>;
  if (err && !data) return <div role="alert" className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">{t("Scholarship suggestions are temporarily unavailable.")}</div>;
  if (!data) return null;

  const items = compact ? data.items.slice(0, 3) : data.items;
  const live = data.live;
  return (
    <div className="space-y-6">
      {items.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">{t("We have no curated programmes for your home-country-only choice yet. Try the search portals below, and ask your school or university about local funding.")}</Card>
      ) : (
        <ul className={compact ? "space-y-3" : "grid gap-4 md:grid-cols-2"}>
          {items.map((s) => (
            <li key={s.id}>
              <Card className="flex h-full flex-col p-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-accent-soft text-primary"><Award className="size-5" /></span>
                  <div className="min-w-0">
                    <h3 className="font-extrabold leading-snug">{s.name}</h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><Globe2 className="size-3.5" />{t(s.destination)}</p>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{s.blurb}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="muted">{t(s.funding === "Full" ? "Full funding" : s.funding === "Partial" ? "Partial funding" : "Funding varies")}</Badge>
                  {s.levels.map((l) => <Badge key={l} variant="muted">{t(LEVEL[l])}</Badge>)}
                  {s.home && <Badge variant="muted"><Check className="size-3" /> {t("From your home country")}</Badge>}
                  {!s.home && s.match_destination && <Badge variant="muted"><Check className="size-3" /> {t("Fits your destination")}</Badge>}
                </div>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">{t("Official website")} <ArrowUpRight className="size-4 rtl:-scale-x-100" /></a>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {!compact && live.status === "ok" && live.items.length > 0 && (
        <section aria-label={t("Live scholarship listings")}>
          <h2 className="text-lg font-extrabold">{t("Live listings")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("Australia and New Zealand university scholarships only; refreshed daily by the provider.")}</p>
          <ul className="mt-3 space-y-2">
            {live.items.map((l, i) => (
              <li key={i} className="rounded-2xl border bg-card p-4 text-sm">
                <p className="font-bold">{l.name}</p>
                <p className="mt-1 text-muted-foreground">{[l.university, l.amount ? `${l.currency} ${l.amount.toLocaleString()}` : "", l.status, l.close_date && `${t("Closes")} ${l.close_date}`].filter(Boolean).join(" · ")}</p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">{t("Source")}: <a className="underline" href={live.source_url} target="_blank" rel="noopener noreferrer">{live.provider}</a></p>
        </section>
      )}
      {!compact && live.status === "unavailable" && <p className="text-sm text-muted-foreground">{t("Live scholarship data is temporarily unavailable. The curated list above is unaffected.")}</p>}

      {!compact && (
        <section aria-label={t("Search portals")}>
          <h2 className="text-lg font-extrabold">{t("Search more scholarships")}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {data.portals.map((p) => (
              <li key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer" className="flex h-full items-start justify-between gap-3 rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-soft"><span className="text-sm"><b className="block">{p.name}</b><span className="text-muted-foreground">{p.blurb}</span></span><ArrowUpRight className="size-4 shrink-0 text-primary rtl:-scale-x-100" /></a></li>
            ))}
          </ul>
        </section>
      )}

      {compact && <Link href="/scholarships" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">{t("See all scholarship options")} <ArrowRight className="size-4 rtl:-scale-x-100" /></Link>}
      <p className="text-xs text-muted-foreground">{t("Programmes are listed for guidance only. Eligibility, deadlines and funding change every year, so always confirm on the official website.")}</p>
    </div>
  );
}
