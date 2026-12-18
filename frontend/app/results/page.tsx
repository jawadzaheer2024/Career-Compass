import type { Metadata } from "next";
import { PageShell } from "@/components/common/page-shell";
import { ResultsView } from "@/components/results/results-view";

export const metadata: Metadata = { title: "Your Career Report | Career Compass" };

export default function ResultsPage() {
  return (
    <PageShell>
      <ResultsView />
    </PageShell>
  );
}
