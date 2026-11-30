import type { Metadata } from "next";

import Button from "@/components/Button";
import { getPublicCarePage } from "@/features/care/publicCarePage";
import { getPublicCarePathways } from "@/features/care/publicCarePathways";
import { pageMetadata } from "@/utils/seo";
import CareHelplines from "./CareHelplines";
import CarePathways from "./CarePathways";
import FindNextStepButton from "./FindNextStepButton";
import StateCommunities from "./StateCommunities";

export async function generateMetadata(): Promise<Metadata> {
  const { metaDescription } = await getPublicCarePage();
  return pageMetadata({ title: "Cares", description: metaDescription, path: "/care" });
}

export default async function MascaCaresPage() {
  const [pathways, page] = await Promise.all([getPublicCarePathways(), getPublicCarePage()]);
  const { hero, closing } = page;

  return (
    <main id="main" className="overflow-hidden bg-white">
      <section className="relative isolate flex min-h-[42rem] items-center overflow-hidden bg-blue-600 pb-24 pt-40 text-white md:pb-32 md:pt-48">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-12 top-20 h-64 w-64 rounded-full border border-yellow-500/25" />
        <div className="pointer-events-none absolute -bottom-44 -left-24 h-96 w-96 rounded-full bg-blue-500/35 blur-3xl" />

        <div className="container relative">
          <div className="max-w-4xl">
            <span className="eyebrow text-yellow-500">{hero.eyebrow}</span>
            <h1 className="mt-6 text-5xl leading-[0.98] text-white sm:text-6xl lg:text-7xl">
              {hero.heading} <span className="font-accent font-normal text-yellow-500">{hero.headingHighlight}</span>
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-blue-100 md:text-xl">{hero.intro}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <FindNextStepButton label={hero.primaryButtonLabel} />
              <Button href={hero.secondaryButtonUrl} variant="outlineLight">
                {hero.secondaryButtonLabel}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <CareHelplines intro={page.helplinesIntro} helplines={page.helplines} offlineCard={page.offlineCard} />

      <CarePathways intro={page.pathwaysIntro} pathways={pathways} />

      <StateCommunities intro={page.statesIntro} states={page.states} descriptions={page.communities} />

      {/* Shares the state section's background, so it only needs bottom spacing. */}
      <section id="quick-support" aria-labelledby="quick-support-heading" className="bg-blue-50">
        <div className="container pb-20 md:pb-28 lg:pb-32">
          <div className="rounded-xl bg-blue-600 px-7 py-10 text-center shadow-brand md:px-12 md:py-14">
            <span className="eyebrow text-yellow-500">{closing.eyebrow}</span>
            <h2 id="quick-support-heading" className="mx-auto mt-4 max-w-3xl text-white">{closing.heading}</h2>
            <p className="mx-auto mt-5 max-w-2xl text-blue-100">{closing.text}</p>
            <Button href={closing.buttonUrl} variant="accent" className="mt-8">
              {closing.buttonLabel} <span aria-hidden>&rarr;</span>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
