"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { LoadingScreen } from "@/components/common/loading-screen";
import { EMPTY_ANALYSIS, EMPTY_ASSESSMENT, KEYS, fingerprint, useStored, type AnalysisStore, type AssessmentStore } from "@/hooks/use-stored";
import { ApiError, analyzeCareer } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { missingRequired, toPayload } from "@/lib/questions";
import type { ApiErrorInfo } from "@/types";
import { Dashboard } from "./dashboard";

const LINES = [
  "Analysing your interests and motivations",
  "Evaluating your strengths and working style",
  "Weighing your education level, budget and goals",
  "Identifying and ranking suitable career fields",
  "Drafting your education guidance",
];

export function ResultsView() {
  const { t, lang } = useI18n();
  const [assessment, setAssessment, aReady] = useStored<AssessmentStore>(KEYS.assessment, EMPTY_ASSESSMENT);
  const [store, setStore, sReady] = useStored<AnalysisStore>(KEYS.analysis, EMPTY_ANALYSIS);
  const [, setRoadmaps] = useStored<Record<string, unknown>>(KEYS.roadmaps, {});
  const [, setProgress] = useStored<Record<string, string[]>>(KEYS.progress, {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiErrorInfo | null>(null);
  const inFlight = useRef(false);

  const answers = assessment.answers;
  const fp = fingerprint(toPayload(answers, lang));
  const incomplete = missingRequired(answers).length > 0;

  const generate = useCallback(async () => {
    if (inFlight.current) return; // never duplicate a request
    inFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      const analysis = await analyzeCareer(answers, lang);
      setStore({ analysis, fingerprint: fp });
      setRoadmaps({}); // roadmaps and progress belong to the previous report
      setProgress({});
      setAssessment((a) => ({ ...a, submitted: false }));
      toast.success(t("Your career report is ready and saved on this device."));
    } catch (e) {
      const info = e instanceof ApiError ? e.info : { code: "unknown", message: "Something unexpected happened. Your answers are saved.", retryable: true };
      setError(info);
      toast.error(t("We couldn't generate your report. Your answers are safe."));
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  }, [answers, lang, fp, setStore, setRoadmaps, setProgress, setAssessment, t]);

  const needsGeneration = aReady && sReady && !incomplete && assessment.submitted && store.fingerprint !== fp;
  useEffect(() => {
    if (needsGeneration && !error) void generate();
  }, [needsGeneration, error, generate]);

  if (!aReady || !sReady) return <LoadingScreen title="Loading your report" lines={["Opening your saved report"]} hint="" />;
  if (error) return <div className="px-4 py-16"><ErrorState error={error} retrying={loading} onRetry={() => { setError(null); void generate(); }} /></div>;
  if (loading || needsGeneration) return <LoadingScreen title="Building your career report" lines={LINES} />;

  if (store.analysis) {
    return (
      <Dashboard
        analysis={store.analysis}
        answers={answers}
        name={answers.name?.trim() || undefined}
        stale={store.fingerprint !== fp}
        onRegenerate={() => {
          if (incomplete) { toast.error(t("Please finish your assessment first.")); return; }
          void generate();
        }}
        onAdopt={(newAnswers, analysis) => {
          setAssessment((a) => ({ ...a, answers: newAnswers, submitted: false }));
          setStore({ analysis, fingerprint: fingerprint(toPayload(newAnswers, lang)) });
          setRoadmaps({}); setProgress({});
          toast.success(t("Scenario saved as your report."));
        }}
      />
    );
  }

  if (Object.keys(answers).length === 0)
    return <EmptyState icon={ClipboardList} title="No report yet" text="Take the short career assessment and we'll generate your personalised top 3 career paths and roadmaps." href="/assessment" cta="Start the assessment" />;
  return <EmptyState icon={ClipboardList} title="Finish your assessment" text="Your answers are saved. Complete the remaining required questions to generate your report." href="/assessment" cta="Continue assessment" />;
}
