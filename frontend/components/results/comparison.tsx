"use client";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, Legend } from "recharts";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { CareerRecommendation } from "@/types";

const COLORS = ["#14264f", "#c8962e", "#2a9d8f"];
const DIMS = [
  ["interest", "Interests"], ["skill", "Skills"], ["academic", "Academics"], ["work_preference", "Work style"],
] as const;
const LEVEL_TONE = { Low: "success", Moderate: "default", High: "warning", "Very High": "warning" } as const;

export function Comparison({ recs }: { recs: CareerRecommendation[] }) {
  const { t } = useI18n();
  const data = DIMS.map(([k, label]) => ({ dim: t(label), ...Object.fromEntries(recs.map((r) => [r.id, r.compatibility[k]])) }));
  return (
    <section aria-labelledby="compare-h" className="space-y-6">
      <div>
        <h2 id="compare-h" className="text-2xl">{t("Compare your three paths")}</h2>
        <p className="mt-1 text-muted-foreground">{t("Fit across four dimensions, plus what each path demands of you.")}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card className="p-4 sm:p-6">
          <h3 className="font-semibold">{t("Fit by dimension")}</h3>
          <div className="mt-2 h-72" role="img" aria-label={`Radar chart comparing ${recs.map((r) => `${r.field_name} (${r.compatibility.overall}%)`).join(", ")}`}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={data} outerRadius="72%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="dim" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                {recs.map((r, i) => (
                  <Radar key={r.id} name={`#${r.rank} ${r.field_name}`} dataKey={r.id} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.14} strokeWidth={2} />
                ))}
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-muted-foreground">{t("Heuristic estimates, not scientific predictions.")}</p>
        </Card>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-start text-sm">
              <caption className="sr-only">Comparison of the three recommended careers</caption>
              <thead>
                <tr className="border-b bg-muted/50">
                  <th scope="col" className="w-32 p-3 font-medium text-muted-foreground" />
                  {recs.map((r, i) => (
                    <th key={r.id} scope="col" className="p-3 align-top">
                      <span className="mb-1 block h-1 w-8 rounded-full" style={{ background: COLORS[i] }} />
                      <Link href={`/roadmap/${r.id}`} className="font-semibold hover:text-primary">{r.field_name}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                <Row label={t("Overall fit")}>{recs.map((r) => <b key={r.id} className="font-display text-lg">{r.compatibility.overall}%</b>)}</Row>
                <Row label={t("First degree")}>{recs.map((r) => r.education.bachelors[0] ?? r.education.alternative_pathways[0] ?? t("Varies"))}</Row>
                <Row label={t("Key skills")}>{recs.map((r) => <span key={r.id} className="flex flex-wrap gap-1">{[...r.skills.technical, ...r.skills.soft].slice(0, 3).map((s) => <Badge key={s} variant="muted">{s}</Badge>)}</span>)}</Row>
                <Row label={t("Career directions")}>{recs.map((r) => [r.opportunities.entry_level[0], r.opportunities.senior_level[0]].filter(Boolean).join(" → "))}</Row>
                <Row label={t("Learning commitment")}>{recs.map((r) => <span key={r.id}><Badge variant={LEVEL_TONE[r.learning_commitment.level]}>{t(r.learning_commitment.level)}</Badge>{r.learning_commitment.time_to_entry && <span className="mt-1 block text-xs text-muted-foreground">{r.learning_commitment.time_to_entry}</span>}</span>)}</Row>
                <Row label={t("Main challenge")}>{recs.map((r) => r.challenges.barriers[0] ?? r.challenges.learning_difficulties)}</Row>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode[] }) {
  return (
    <tr>
      <th scope="row" className="p-3 align-top text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</th>
      {children.map((c, i) => <td key={i} className="p-3 align-top text-sm">{c}</td>)}
    </tr>
  );
}
