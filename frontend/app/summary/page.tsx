import type { Metadata } from "next";
import { PageShell } from "@/components/common/page-shell";
import { Summary } from "@/components/summary/summary";

export const metadata: Metadata = { title: "Parent & counsellor summary | Career Compass" };

export default function SummaryPage() {
  return (
    <PageShell>
      <Summary />
    </PageShell>
  );
}
