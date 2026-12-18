"use client";
import { useEffect, useState } from "react";
import { ExternalLink, Loader2, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorState } from "@/components/common/error-state";
import { ApiError, jobsMarket } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ApiErrorInfo, CareerRecommendation, JobMarket } from "@/types";

const ascii = (s: string) => /^[\x20-\x7E]+$/.test(s);
const clean = (s: string) => s.replace(/\(.*?\)/g, "").replace(/[/,&].*$/, "").trim();

/** Real, current remote openings from Remotive for roles related to a recommendation. */
export function JobsPanel({ rec }: { rec: CareerRecommendation }) {
  const { t } = useI18n();
  const suggestions = [...rec.opportunities.entry_level, ...rec.opportunities.mid_level, ...rec.relevant_professions]
    .map(clean).filter((s) => s.length > 2 && ascii(s)).filter((s, i, a) => a.indexOf(s) === i).slice(0, 5);
  const [query, setQuery] = useState(suggestions[0] ?? (ascii(rec.field_name) ? clean(rec.field_name) : ""));
  const [input, setInput] = useState(query);
  const [data, setData] = useState<JobMarket | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiErrorInfo | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) return;
    let live = true;
    setLoading(true); setError(null);
    jobsMarket(query.trim())
      .then((d) => live && setData(d))
      .catch((e) => live && setError(e instanceof ApiError ? e.info : { code: "unknown", message: "Something unexpected happened.", retryable: true }))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [query]);

  const go = (q: string) => { setInput(q); setQuery(q); };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl">{t("Live job market")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("Real, current remote openings for roles related to this path. This is a sample of the market, not a forecast.")}</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("Suggested roles")}>
        {suggestions.map((s) => <button key={s} type="button" onClick={() => go(s)} className={cn("rounded-lg border px-3 py-1.5 text-sm transition-colors hover:border-primary/60", s === query ? "border-primary bg-accent-soft text-primary" : "bg-card")}>{s}</button>)}
      </div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (input.trim().length > 1) setQuery(input.trim()); }}>
        <Input value={input} maxLength={60} onChange={(e) => setInput(e.target.value)} placeholder={t("Search a role in English, e.g. data analyst")} aria-label={t("Search a role")} dir="ltr" />
        <Button type="submit" variant="outline" aria-label={t("Search")}><Search /></Button>
      </form>

      {loading && <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status"><Loader2 className="size-4 animate-spin" /> {t("Loading live listings")}…</p>}
      {error && <ErrorState error={error} retrying={loading} onRetry={() => { setError(null); setQuery((q) => q + " "); }} editHref="/results" />}
      {!loading && !error && data && (
        <div dir="ltr" className="space-y-4">
          <p className="text-sm"><b className="font-display text-2xl">{data.count}{data.capped ? "+" : ""}</b> <span className="text-muted-foreground">{t("matching remote openings found for")} “{data.query}”</span></p>
          {data.jobs.length === 0 ? <p className="rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground">{t("No matching remote listings right now. Try a broader role name.")}</p> : (
            <ul className="divide-y rounded-xl border bg-card">
              {data.jobs.map((j) => (
                <li key={j.url}>
                  <a href={j.url} target="_blank" rel="noopener noreferrer" className="flex items-start justify-between gap-4 p-4 transition-colors hover:bg-muted/50">
                    <span className="min-w-0"><span className="block font-medium">{j.title}</span><span className="block text-sm text-muted-foreground">{j.company}{j.location && ` · ${j.location}`}</span></span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">{j.job_type && <Badge variant="muted">{j.job_type}</Badge>}{j.published}<ExternalLink className="size-3.5" /></span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-muted-foreground" dir={undefined}>{t("Source")}: <a className="underline" href={data.source_url} target="_blank" rel="noopener noreferrer">{data.source}</a>. {t("Remote jobs only; listings are delayed by about 24 hours. Click a listing to view and apply on the original site.")}</p>
        </div>
      )}
    </div>
  );
}
