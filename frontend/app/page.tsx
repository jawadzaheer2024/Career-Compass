import { PageShell } from "@/components/common/page-shell";
import { Hero } from "@/components/landing/hero";
import { Benefits, Discovery, Examples, Faq, Features, FinalCta, HowItWorks, Stats } from "@/components/landing/sections";

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <Stats />
      <HowItWorks />
      <Features />
      <Discovery />
      <Benefits />
      <Examples />
      <Faq />
      <FinalCta />
    </PageShell>
  );
}
