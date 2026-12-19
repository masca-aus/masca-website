import { Directory, DemoContacts, Wording } from "./Guides";
import PostcardPreview from "./PostcardPreview";
import type { Metadata } from "next";

import Image from "next/image";
import { Mail, Phone } from "lucide-react";
import styles from "./care.module.css";
import Button from "@/components/Button";
import { getPublicCarePage, dialable } from "@/features/care/publicCarePage";
import { getPublicCarePathways } from "@/features/care/publicCarePathways";
import { pageMetadata } from "@/utils/seo";
import CareHelplines from "./CareHelplines";
import CarePathways from "./CarePathways";
import FindNextStepButton from "./FindNextStepButton";
import StateCommunities from "./StateCommunities";

export async function generateMetadata(): Promise<Metadata> {
  const { metaDescription } = await getPublicCarePage();
  return pageMetadata({
    title: "Cares",
    description: metaDescription,
    path: "/care",
  });
}

export default async function MascaCaresPage() {
  const [pathways, page] = await Promise.all([
    getPublicCarePathways(),
    getPublicCarePage(),
  ]);
  const { hero, closing } = page;
  const preview = process.env.VERCEL_ENV === "preview";
  const urgent = page.helplines.filter((line) => line.urgent);
  const contacts = (
    <>
      <CareHelplines
        intro={page.helplinesIntro}
        helplines={page.helplines}
        offlineCard={page.offlineCard}
      />
      {preview && <DemoContacts />}
    </>
  );

  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero}>
        <div className={`container ${styles.lead}`}>
          <div>
            <span className="eyebrow text-yellow-500">
              {preview ? "MASCA Cares" : hero.eyebrow}
            </span>
            <h1>
              {preview ? (
                <Wording id="s0" field="title">
                  {hero.heading}
                </Wording>
              ) : (
                hero.heading
              )}{" "}
              <span className="font-accent font-normal text-yellow-500">
                {hero.headingHighlight}
              </span>
            </h1>
            <p>
              {preview ? (
                <Wording id="s0" field="description">
                  Find support, explore student guides and meet other Malaysians
                  in Australia.
                </Wording>
              ) : (
                hero.intro
              )}
            </p>
            <div className="flex flex-wrap gap-3">
              {(preview || pathways.length > 0) && (
                <FindNextStepButton
                  label={
                    preview ? "Explore resources" : hero.primaryButtonLabel
                  }
                />
              )}
              <Button
                href={preview ? "#helplines" : hero.secondaryButtonUrl}
                variant="outlineLight"
              >
                {preview ? "View helplines" : hero.secondaryButtonLabel}
              </Button>
            </div>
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
                d="M214 51C172 28 201 1 214 25C234 -5 256 26 214 51Z M38 106l-18 -5m29 -8L37 76m28 9 -2 -16M381 101l18 -14m-13 26 25 -4"
              />
              <path
                fill="#fc0"
                d="M327 42q3 23 22 24q-20 3-22 24q-4-22-23-24q19-2 23-24M16 174q3 17 17 18q-16 3-17 18q-2-16-17-18q15-1 17-18"
              />
            </svg>
          </div>
        </div>
      </section>

      {preview
        ? urgent.length > 0 && (
            <div className={styles.urgent}>
              {urgent.map((line) => (
                <a key={line.id} href={`tel:${dialable(line.phone)}`}>
                  <Phone size={16} aria-hidden />
                  {line.category || line.name} · Call {line.phone}
                </a>
              ))}
            </div>
          )
        : contacts}

      {preview ? (
        <Directory intro={page.pathwaysIntro} />
      ) : (
        <CarePathways intro={page.pathwaysIntro} pathways={pathways} />
      )}

      {preview ? (
        <PostcardPreview />
      ) : (
        <StateCommunities intro={page.statesIntro} />
      )}

      {preview && (
        <div id="helplines" className={styles.contacts}>
          {contacts}
        </div>
      )}
      <section
        id="quick-support"
        aria-labelledby="quick-support-heading"
        className="bg-blue-50"
      >
        <div className="container pb-14">
          <div className="rounded-2xl bg-blue-600 px-6 py-10 text-center">
            {!preview && (
              <span className="eyebrow text-yellow-500">{closing.eyebrow}</span>
            )}
            <h2
              id="quick-support-heading"
              className="mx-auto mt-4 max-w-3xl text-white"
            >
              {preview ? (
                <Wording id="s4" field="title">
                  Need more help?
                </Wording>
              ) : (
                closing.heading
              )}
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-blue-100">
              {preview ? (
                <Wording id="s4" field="description">
                  {closing.text}
                </Wording>
              ) : (
                closing.text
              )}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
              <a
                className="inline-flex items-center gap-2 font-semibold text-white underline underline-offset-4"
                href="mailto:cares@masca.org.au"
              >
                <Mail size={18} aria-hidden />
                cares@masca.org.au
              </a>
              {!preview && (
                <Button href={closing.buttonUrl} variant="accent">
                  {closing.buttonLabel} <span aria-hidden>&rarr;</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
