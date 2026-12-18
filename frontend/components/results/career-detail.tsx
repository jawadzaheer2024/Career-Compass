"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowLeft, ArrowRight, Briefcase, GraduationCap, Layers, Lightbulb, Map as MapIcon, Sparkles, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingScreen } from "@/components/common/loading-screen";
import { ScoreRing } from "@/components/common/score-ring";
import { RoadmapTimeline } from "@/components/roadmap/timeline";
import { EMPTY_ANALYSIS, EMPTY_ASSESSMENT, KEYS, useStored, type AnalysisStore, type AssessmentStore } from "@/hooks/use-stored";
import { ApiError, generateRoadmap } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { JobsPanel } from "./jobs-panel";
import type { ApiErrorInfo, CareerRecommendation, Roadmap } from "@/types";

const TABS = [
  { id: "overview", label: "Overview", icon: Sparkles },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "opportunities", label: "Careers", icon: Briefcase },
  { id: "challenges", label: "Challenges", icon: AlertTriangle },
  { id: "jobs", label: "Job market", icon: Briefcase },
  { id: "roadmap", label: "Roadmap", icon: MapIcon },
] as const;
type TabId = (typeof TABS)[number]["id"];

const ROADMAP_LINES = ["Starting from your current education level", "Planning phases from foundation to growth", "Matching tasks to your budget and goals", "Choosing real, free-first resources"];

export function CareerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t, lang } = useI18n();
  const [{ analysis }, , aReady] = useStored<AnalysisStore>(KEYS.analysis, EMPTY_ANALYSIS);
  const [{ answers }, , sReady] = useStored<AssessmentStore>(KEYS.assessment, EMPTY_ASSESSMENT);
  const [roadmaps, setRoadmaps, rReady] = useStored<Record<string, Roadmap>>(KEYS.roadmaps, {});
  const [progress, setProgress] = useStored<Record<string, string[]>>(KEYS.progress, {});
  const [tab, setTab] = useState<TabId>("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiErrorInfo | null>(null);
  const inFlight = useRef<string | null>(null);

  const rec = analysis?.recommendations.find((r) => r.id === id);

  useEffect(() => {
    const h = window.location.hash.replace("#", "") as TabId;
    if (TABS.some((t) => t.id === h)) setTab(h);
  }, []);
  const selectTab = (t: TabId) => { setTab(t); history.replaceState(null, "", `#${t}`); };

  const load = useCallback(async (r: CareerRecommendation) => {
    if (inFlight.current === r.id) return;
    inFlight.current = r.id;
    setLoading(true); setError(null);
    try {
      const roadmap = await generateRoadmap(answers, r, lang);
      setRoadmaps((m) => ({ ...m, [r.id]: roadmap }));
      toast.success(t("Your personalised roadmap is ready."));
    } catch (e) {
      setError(e instanceof ApiError ? e.info : { code: "unknown", message: "Something unexpected happened. Your answers are saved.", retryable: true });
    } finally { inFlight.current = null; setLoading(false); }
  }, [answers, lang, setRoadmaps, t]);

  const roadmap = rec ? roadmaps[rec.id] : undefined;
  useEffect(() => {
    if (tab === "roadmap" && rec && rReady && !roadmap && !error) void load(rec);
  }, [tab, rec, rReady, roadmap, error, load]);
  useEffect(() => { setError(null); }, [id]);

  const toggle = (key: string) => {
    if (!rec) return;
    setProgress((p) => {
      const cur = p[rec.id] ?? [];
      const adding = !cur.includes(key);
      if (adding) toast.success(t("Progress updated"), { duration: 1200 });
      return { ...p, [rec.id]: adding ? [...cur, key] : cur.filter((k) => k !== key) };
    });
  };

  if (!aReady || !sReady || !rReady) return <LoadingScreen title="Opening your report" lines={["Loading your saved report"]} hint="" />;
  if (!analysis) return <EmptyState icon={Layers} title="No saved report" text="Complete the career assessment to generate your recommendations and roadmaps." href="/assessment" cta="Start the assessment" />;
  if (!rec) return <EmptyState icon={Layers} title="Career not found" text="We couldn't find that recommendation in your saved report." href="/results" cta="Back to results" />;

  const recs = analysis.recommendations;
  const idx = recs.findIndex((r) => r.id === rec.id);
  const prev = recs[idx - 1], next = recs[idx + 1];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/results" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4 rtl:-scale-x-100" /> {t("All recommendations")}</Link>

      <div role="tablist" aria-label={t("Recommendations")} className="mt-5 flex flex-wrap gap-2">
        {recs.map((r) => (
          <Link key={r.id} href={`/roadmap/${r.id}${tab !== "overview" ? `#${tab}` : ""}`} role="tab" aria-selected={r.id === rec.id} className={cn("rounded-lg border px-4 py-1.5 text-sm font-medium transition-colors", r.id === rec.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>
            #{r.rank} {r.field_name}
          </Link>
        ))}
      </div>

      <motion.header key={rec.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-col gap-6 rounded-xl border bg-card p-6 shadow-soft sm:flex-row sm:items-center sm:p-8">
        <ScoreRing value={rec.compatibility.overall} size={104} stroke={7} label={t("Compatibility")} />
        <div className="min-w-0">
          <Badge>{rec.industry_category || t("Career field")}</Badge>
          <h1 className="mt-2 text-2xl sm:text-3xl">{rec.field_name}</h1>
          <p className="mt-2 text-muted-foreground">{rec.short_description}</p>
        </div>
      </motion.header>

      <div role="tablist" aria-label={t("Sections")} className="no-scrollbar -mx-4 mt-6 flex gap-1 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0">
        {TABS.map((tb) => (
          <button key={tb.id} role="tab" id={`tab-${tb.id}`} aria-selected={tab === tb.id} aria-controls={`panel-${tb.id}`} onClick={() => selectTab(tb.id)} className={cn("relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition-colors", tab === tb.id ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
            <tb.icon className="size-4" /> {t(tb.label)}
            {tab === tb.id && <motion.span layoutId="tab-underline" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-gold" />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-8">
          {tab === "overview" && <Overview rec={rec} />}
          {tab === "education" && <Education rec={rec} />}
          {tab === "skills" && <Skills rec={rec} />}
          {tab === "opportunities" && <Opportunities rec={rec} />}
          {tab === "challenges" && <Challenges rec={rec} />}
          {tab === "jobs" && <JobsPanel key={rec.id} rec={rec} />}
          {tab === "roadmap" && (
            error ? <ErrorState error={error} retrying={loading} onRetry={() => { setError(null); void load(rec); }} editHref="/results" />
            : roadmap ? <RoadmapTimeline roadmap={roadmap} done={progress[rec.id] ?? []} onToggle={toggle} />
            : <LoadingScreen title="Building your roadmap" lines={ROADMAP_LINES} />
          )}
        </motion.div>
      </AnimatePresence>

      <nav aria-label="Recommendation navigation" className="mt-14 flex items-center justify-between gap-3 border-t pt-6">
        {prev ? <Button variant="outline" asChild><Link href={`/roadmap/${prev.id}${tab !== "overview" ? `#${tab}` : ""}`}><ArrowLeft className="rtl:-scale-x-100" /> <span className="max-w-40 truncate">{prev.field_name}</span></Link></Button> : <span />}
        {next ? <Button variant="outline" asChild><Link href={`/roadmap/${next.id}${tab !== "overview" ? `#${tab}` : ""}`}><span className="max-w-40 truncate">{next.field_name}</span> <ArrowRight className="rtl:-scale-x-100" /></Link></Button> : <span />}
      </nav>
    </div>
  );
}

function List({ items, className }: { items: string[]; className?: string }) {
  const { t } = useI18n();
  if (!items.length) return <p className="text-sm text-muted-foreground">{t("Not specified for this path.")}</p>;
  return <ul className={cn("space-y-1.5 text-sm", className)}>{items.map((i) => <li key={i} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />{i}</li>)}</ul>;
}
function Block({ title, children, icon: Icon }: { title: string; children: React.ReactNode; icon?: typeof Sparkles }) {
  const { t } = useI18n();
  return <Card className="p-5"><h3 className="mb-3 flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">{Icon && <Icon className="size-4 text-gold" />}{t(title)}</h3>{children}</Card>;
}

function Overview({ rec }: { rec: CareerRecommendation }) {
  const { t } = useI18n();
  const bars = [["Interest alignment", rec.compatibility.interest], ["Skill alignment", rec.compatibility.skill], ["Academic alignment", rec.compatibility.academic], ["Work-preference alignment", rec.compatibility.work_preference]] as const;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Block title="Why it matches you" icon={Lightbulb}><p className="text-sm">{rec.why_it_matches}</p>
        {rec.relevant_professions.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{rec.relevant_professions.map((p) => <Badge key={p} variant="muted">{p}</Badge>)}</div>}</Block>
      <Block title="Compatibility breakdown" icon={Sparkles}>
        <div className="space-y-3.5">
          {bars.map(([label, v]) => (
            <div key={label}><div className="mb-1 flex justify-between text-sm"><span>{t(label)}</span><span className="font-semibold tabular-nums">{v}%</span></div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted"><motion.div className="h-full rounded-full bg-gold" initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.8, ease: "easeOut" }} /></div></div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">{t("Heuristic estimates to guide exploration, not scientific predictions.")}</p>
      </Block>
      <Block title="Learning commitment"><div className="flex items-center gap-2"><Badge variant={rec.learning_commitment.level === "Low" ? "success" : rec.learning_commitment.level === "Moderate" ? "default" : "warning"}>{t(rec.learning_commitment.level)}</Badge>{rec.learning_commitment.time_to_entry && <span className="text-sm text-muted-foreground">{t("Typically {x} to enter", { x: rec.learning_commitment.time_to_entry })}</span>}</div><p className="mt-3 text-sm">{rec.learning_commitment.summary}</p></Block>
    </div>
  );
}

function Education({ rec }: { rec: CareerRecommendation }) {
  const { t } = useI18n();
  const e = rec.education;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Block title="Bachelor's degrees" icon={GraduationCap}><List items={e.bachelors} /></Block>
      <Block title="Master's degrees"><List items={e.masters} /></Block>
      {e.phd_research.length > 0 && <Block title="PhD / research options"><List items={e.phd_research} /></Block>}
      <Block title="Important subjects"><List items={e.required_subjects} /></Block>
      <Block title="Typical admission prerequisites"><List items={e.admission_prerequisites} /><p className="mt-3 text-xs text-muted-foreground">{t("General guidance only. Check current requirements with each institution.")}</p></Block>
      <Block title="Alternative pathways"><List items={e.alternative_pathways} /></Block>
    </div>
  );
}

function Skills({ rec }: { rec: CareerRecommendation }) {
  const s = rec.skills;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Block title="Technical skills" icon={Wrench}><List items={s.technical} /></Block>
      <Block title="Soft skills"><List items={s.soft} /></Block>
      <Block title="Domain knowledge"><List items={s.domain_knowledge} /></Block>
      <Block title="Practical experience"><List items={s.practical_experience} /></Block>
    </div>
  );
}

function Opportunities({ rec }: { rec: CareerRecommendation }) {
  const o = rec.opportunities;
  return (
    <div className="grid gap-5 md:grid-cols-3">
      <Block title="Entry level" icon={Briefcase}><List items={o.entry_level} /></Block>
      <Block title="Mid level"><List items={o.mid_level} /></Block>
      <Block title="Senior level"><List items={o.senior_level} /></Block>
      <Block title="Specializations"><List items={o.specializations} /></Block>
      <Block title="Industries"><List items={o.industries} /></Block>
    </div>
  );
}

function Challenges({ rec }: { rec: CareerRecommendation }) {
  const { t } = useI18n();
  const c = rec.challenges;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Block title="Learning difficulties" icon={AlertTriangle}><p className="text-sm">{c.learning_difficulties || t("Not specified for this path.")}</p></Block>
      <Block title="Required commitment"><p className="text-sm">{c.commitment || t("Not specified for this path.")}</p></Block>
      <Block title="Possible barriers"><List items={c.barriers} /></Block>
      <Block title="Things to consider"><List items={c.considerations} /></Block>
      <p className="text-xs text-muted-foreground md:col-span-2">{t("No career is guaranteed. Outcomes depend on effort, opportunity and market conditions.")}</p>
    </div>
  );
}
