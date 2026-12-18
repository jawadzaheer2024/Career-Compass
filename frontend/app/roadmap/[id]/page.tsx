import type { Metadata } from "next";
import { PageShell } from "@/components/common/page-shell";
import { CareerDetail } from "@/components/results/career-detail";

export const metadata: Metadata = { title: "Career Roadmap | Career Compass" };

export default function RoadmapPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PageShell>
      <CareerDetail params={params} />
    </PageShell>
  );
}
