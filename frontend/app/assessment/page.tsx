import type { Metadata } from "next";
import { PageShell } from "@/components/common/page-shell";
import { Wizard } from "@/components/assessment/wizard";

export const metadata: Metadata = { title: "Career Assessment | Career Compass" };

export default function AssessmentPage() {
  return (
    <PageShell footer={false}>
      <Wizard />
    </PageShell>
  );
}
