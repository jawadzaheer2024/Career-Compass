import type { ApiErrorInfo, Answers, CareerAnalysis, CareerRecommendation, ChatMessage, JobMarket, ReportContext, Roadmap, ScholarshipResult } from "@/types";
import type { Lang } from "./i18n";
import { toPayload } from "./questions";

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  info: ApiErrorInfo;
  constructor(info: ApiErrorInfo) {
    super(info.message);
    this.info = info;
  }
}

const SAFE = "Your answers are saved on this device.";

async function request<T>(path: string, body?: unknown, timeoutMs = 130_000): Promise<T> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new ApiError({ code: "offline", message: `You appear to be offline. ${SAFE} Reconnect and try again.`, retryable: true });
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (res.ok) return (await res.json()) as T;

    let err: { code?: string; message?: string; retryable?: boolean; retry_after?: number | null } | undefined;
    try {
      err = (await res.json())?.error;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError({
      code: err?.code ?? `http_${res.status}`,
      message: err?.message ?? `Something went wrong (code ${res.status}). ${SAFE}`,
      retryable: err?.retryable ?? res.status >= 500,
      retryAfter: err?.retry_after ?? null,
    });
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if ((e as Error).name === "AbortError") {
      throw new ApiError({ code: "client_timeout", message: `This is taking longer than expected. ${SAFE} Please try again.`, retryable: true });
    }
    throw new ApiError({
      code: "backend_unreachable",
      message: `We couldn't reach the Career Compass server. ${SAFE} Check your connection or try again in a moment.`,
      retryable: true,
    });
  } finally {
    clearTimeout(timer);
  }
}

export const analyzeCareer = (answers: Answers, lang: Lang) => request<CareerAnalysis>("/api/career/analyze", toPayload(answers, lang));

export const generateRoadmap = (answers: Answers, rec: CareerRecommendation, lang: Lang) =>
  request<Roadmap>("/api/career/roadmap", {
    assessment: toPayload(answers, lang),
    recommendation: {
      field_name: rec.field_name,
      short_description: rec.short_description,
      bachelors: rec.education.bachelors.slice(0, 5),
      masters: rec.education.masters.slice(0, 5),
      admission_prerequisites: rec.education.admission_prerequisites.slice(0, 5),
    },
  });

/** Compact report context for the chat (keeps requests small). */
export const reportContext = (a: CareerAnalysis): ReportContext => ({
  profile_summary: a.profile_summary.slice(0, 850),
  education_direction: a.education_direction.slice(0, 550),
  careers: a.recommendations.map((r) => ({
    field_name: r.field_name.slice(0, 150),
    short_description: r.short_description.slice(0, 450),
    overall: r.compatibility.overall,
    degrees: [...r.education.bachelors, ...r.education.masters].slice(0, 5),
    barriers: r.challenges.barriers.slice(0, 3),
  })),
});

export const askCounsellor = (answers: Answers, lang: Lang, report: ReportContext, messages: ChatMessage[]) =>
  request<{ reply: string }>("/api/career/chat", { assessment: toPayload(answers, lang), report, messages: messages.slice(-10) }, 60_000);

export const jobsMarket = (q: string) => request<JobMarket>(`/api/jobs/market?q=${encodeURIComponent(q)}`, undefined, 25_000);

export const scholarshipMatch = (a: Answers, lang: Lang) =>
  request<ScholarshipResult>("/api/scholarships/match", {
    education_level: a.education_level ?? "", edu_pathway: a.edu_pathway ?? "", country: a.country ?? "",
    study_abroad: a.study_abroad ?? "", destinations: a.destinations ?? [], scholarship: a.scholarship ?? "",
    interests: a.favorite_subjects ?? [], language: lang,
  }, 20_000);
