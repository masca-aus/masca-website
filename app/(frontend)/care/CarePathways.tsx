"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, BriefcaseBusiness, Compass, GraduationCap, HeartHandshake, House, ShieldCheck, Users, Wallet, type LucideIcon,
} from "lucide-react";
import type { CarePathwayIcon } from "@/features/care/carePathwayIcons";
import type { PublicCarePage } from "@/features/care/publicCarePage";
import { carePathwayHref } from "@/features/care/carePathwayLinks";
import type { PublicCarePathway } from "@/features/care/publicCarePathways";

const icons: Record<CarePathwayIcon, LucideIcon> = {
  heart: HeartHandshake,
  wallet: Wallet,
  home: House,
  graduation: GraduationCap,
  briefcase: BriefcaseBusiness,
  shield: ShieldCheck,
  users: Users,
  compass: Compass,
};

// Used when an editor leaves a category's header blank.
const defaultEyebrows = ["Start here", "Plan ahead", "Find your footing", "Keep moving"];
const eyebrowFor = (pathway: PublicCarePathway, index: number) =>
  pathway.header || defaultEyebrows[index % defaultEyebrows.length];

// Tailwind only ships classes it can see spelled out, so the column counts are listed.
const pathwayColumnClasses: Record<number, string> = { 2: "xl:grid-cols-2", 3: "xl:grid-cols-3", 4: "xl:grid-cols-4" };

/** Keeps the category rows balanced when editors add or remove parent categories. */
function pathwayColumns(count: number): number {
  if (count <= 4) return Math.max(count, 2);
  if (count % 4 === 0) return 4;
  return count <= 6 || count % 3 === 0 ? 3 : 4;
}

const topicCount = (count: number) => `${count} ${count === 1 ? "topic" : "topics"}`;

export default function CarePathways({
  intro,
  pathways,
}: {
  intro: PublicCarePage["pathwaysIntro"];
  pathways: PublicCarePathway[];
}) {
  const [active, setActive] = useState<number>(pathways[0]?.id ?? 0);
  const detailsRef = useRef<HTMLDivElement>(null);
  const selected = pathways.find((pathway) => pathway.id === active) ?? pathways[0];
  if (!selected) return null;
  const SelectedIcon = icons[selected.icon];

  function explorePathway(pathway: number) {
    setActive(pathway);
    requestAnimationFrame(() => {
      detailsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  return (
    <section id="choose-a-path" aria-labelledby="choose-a-path-heading" className="container section-pad scroll-mt-24">
      <div className="mx-auto max-w-3xl text-center">
        <span className="eyebrow text-red-600">{intro.eyebrow}</span>
        <h2 id="choose-a-path-heading" className="mt-4 text-blue-600">{intro.heading}</h2>
        <p className="mt-5 text-gray-700">{intro.intro}</p>
      </div>

      <div role="group" aria-label="Care pathways" className={`mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 ${pathwayColumnClasses[pathwayColumns(pathways.length)]}`}>
        {pathways.map((pathway, index) => {
          const Icon = icons[pathway.icon];
          const isActive = pathway.id === selected.id;
          return (
            <button
              key={pathway.id}
              type="button"
              aria-pressed={isActive}
              aria-controls="pathway-details"
              onClick={() => explorePathway(pathway.id)}
              className={`group flex flex-col items-start rounded-xl border-2 p-6 text-left transition duration-200 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-yellow-500 sm:min-h-72 md:p-8 ${
                isActive
                  ? "border-blue-600 bg-blue-600 text-white shadow-brand lg:-translate-y-2"
                  : "border-blue-100 bg-white text-blue-600 shadow-sm hover:-translate-y-1 hover:border-blue-600 hover:shadow-lg"
              }`}
            >
              <span className="flex w-full items-center gap-4 sm:block">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${isActive ? "bg-yellow-500 text-blue-900" : "bg-blue-50 text-blue-600"}`}>
                  <Icon size={24} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="block sm:mt-8">
                  <span className={`eyebrow block ${isActive ? "text-yellow-500" : "text-red-600"}`}>{eyebrowFor(pathway, index)}</span>
                  <span className="mt-1 block font-secondary text-2xl font-bold leading-tight sm:mt-3 sm:text-3xl">{pathway.title}</span>
                </span>
              </span>
              <span className={`mt-4 block leading-relaxed ${isActive ? "text-blue-100" : "text-gray-700"}`}>
                {pathway.shortDescription}
              </span>
              <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold">
                {isActive ? "Showing below" : "Explore this path"}
                <ArrowRight size={17} className={`transition-transform ${isActive ? "rotate-90" : "group-hover:translate-x-1"}`} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      <div
        ref={detailsRef}
        id="pathway-details"
        aria-live="polite"
        aria-labelledby="pathway-details-heading"
        className="mt-8 scroll-mt-24 rounded-xl border-2 border-blue-100 bg-blue-50 p-5 md:p-8"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-yellow-500">
            <SelectedIcon size={20} strokeWidth={2} aria-hidden="true" />
          </span>
          <h3 id="pathway-details-heading" className="font-secondary text-2xl font-bold text-blue-600 md:text-3xl">
            Inside {selected.title}
          </h3>
          {selected.children.length ? (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-blue-600">{topicCount(selected.children.length)}</span>
          ) : null}
        </div>

        {selected.children.length ? (
          <ul role="list" className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selected.children.map((item) => (
              <li key={item.id} className="flex">
                <Link
                  href={carePathwayHref(selected, item)}
                  className="group flex w-full flex-col items-start rounded-lg border border-transparent bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-600 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:p-6"
                >
                  <strong className="text-lg text-blue-600">{item.title}</strong>
                  {item.shortDescription ? (
                    <span className="mt-2 text-sm leading-relaxed text-gray-700">{item.shortDescription}</span>
                  ) : null}
                  {item.subsections.length ? (
                    <span className="mt-auto pt-4 text-xs font-bold uppercase tracking-wider text-red-600">{topicCount(item.subsections.length)}</span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 max-w-xl leading-relaxed text-gray-700">
            Resources for {selected.title} are on their way. In the meantime,{" "}
            <Link href="/contact" className="font-bold text-blue-600 underline decoration-yellow-500 decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
              talk to MASCA
            </Link>{" "}
            and we&apos;ll point you in the right direction.
          </p>
        )}
      </div>
    </section>
  );
}
