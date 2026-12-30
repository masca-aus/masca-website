import { Directory } from "./Guides";
import Communities from "./Communities";
import { loadPublicCares } from "@/features/care/store";
import { defaultCarePageCopy } from "@/features/care/carePageCopy";
import type { Metadata } from "next";

import Image from "next/image";
import { Mail, Phone } from "lucide-react";
import styles from "./care.module.css";
import { carePage, dialable } from "@/features/care/publicCarePage";
import { pageMetadata } from "@/utils/seo";
import CareHelplines from "./CareHelplines";
import CareHeroActions from "./CareHeroActions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMetadata({
  title: "Cares",
  description: defaultCarePageCopy.metaDescription,
  path: "/care",
});
export default async function MascaCaresPage() {
  const { rows, cards } = await loadPublicCares();
  const page = carePage(rows);
  const { hero, closing } = page;
  const urgent = page.helplines.filter((line) => line.urgent);
  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero}>
        <div className={`container ${styles.lead}`}>
          <div>
            <span className="eyebrow text-yellow-500">{hero.eyebrow}</span>
            <h1>
              {hero.heading === defaultCarePageCopy.hero.heading ? (
                <>
                  Life in Australia, made a little{" "}
                  <span className="font-accent font-normal text-yellow-500">
                    {hero.headingHighlight}
                  </span>
                </>
              ) : (
                hero.heading
              )}
            </h1>
            <p>{hero.intro}</p>
            <CareHeroActions
              primary={hero.primaryButtonLabel}
              secondary={hero.secondaryButtonLabel}
              secondaryUrl={hero.secondaryButtonUrl}
            />
          </div>
          <div className={styles.art} aria-hidden="true">
            <div>
              {[1, 2, 6].map((id) => (
                <Image
                  key={id}
                  src={`/casts/Group%20${id}.svg`}
                  alt=""
                  width={165}
                  height={236}
                  unoptimized
                />
              ))}
            </div>
            <svg
              viewBox="0 0 430 330"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                stroke="white"
                strokeWidth="4"
                pathLength="1"
                d="M214 51C172 28 201 1 214 25C234 -5 256 26 214 51Z"
              />
              <path
                stroke="white"
                strokeWidth="4"
                d="M38 106l-18 -5m29 -8L37 76m28 9 -2 -16M381 101l18 -14m-13 26 25 -4"
              />
              <path
                fill="#fc0"
                d="M327 42q3 23 22 24q-20 3-22 24q-4-22-23-24q19-2 23-24M16 174q3 17 17 18q-16 3-17 18q-2-16-17-18q15-1 17-18"
              />
            </svg>
          </div>
        </div>
      </section>

      {urgent.length > 0 && (
        <div className={styles.urgent}>
          {urgent.map((line) => (
            <a key={line.id} href={`tel:${dialable(line.phone)}`}>
              <Phone size={16} aria-hidden />
              {line.category || line.name} · Call {line.phone}
            </a>
          ))}
        </div>
      )}
      <Directory rows={rows} intro={page.pathwaysIntro} />
      <Communities cards={cards} intro={page.statesIntro} />
      <div id="helplines" tabIndex={-1} className={styles.contacts}>
        <CareHelplines
          intro={page.helplinesIntro}
          helplines={page.helplines}
          offlineCard={page.offlineCard}
        />
      </div>
      <section
        id="quick-support"
        aria-labelledby="quick-support-heading"
        className={`bg-blue-50 ${styles.closing}`}
      >
        <div className="container pb-14">
          <div className="rounded-2xl bg-blue-600 px-6 py-10 text-center">
            <h2
              id="quick-support-heading"
              className="mx-auto mt-4 max-w-3xl text-white"
            >
              {closing.heading}
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-blue-100">
              {closing.text}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
              <a
                className="inline-flex items-center gap-2 font-semibold text-white underline underline-offset-4"
                href="mailto:cares@masca.org.au"
              >
                <Mail size={18} aria-hidden />
                cares@masca.org.au
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
