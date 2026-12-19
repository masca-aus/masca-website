"use client";

import { Fragment, useEffect, useState } from "react";
import styles from "./care.module.css";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  BriefcaseBusiness,
  Compass,
  GraduationCap,
  HeartHandshake,
  House,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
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

export default function CarePathways({
  intro,
  pathways,
  tools,
}: {
  intro: PublicCarePage["pathwaysIntro"];
  pathways: PublicCarePathway[];
  tools?: React.ReactNode;
}) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    function restore() {
      const current = pathways.find(
        (item) => location.hash === "#path-" + item.slug,
      );
      setActive(current?.id ?? null);
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, [pathways]);

  if (!pathways.length) return null;
  const columns =
    pathways.length === 5 || pathways.length === 6
      ? 3
      : Math.min(4, pathways.length);
  return (
    <section
      id="choose-a-path"
      aria-labelledby="choose-a-path-heading"
      className={`container ${styles.section}`}
    >
      {!tools && <span className={styles.label}>{intro.eyebrow}</span>}
      <h2 id="choose-a-path-heading">{intro.heading}</h2>
      {intro.intro && <p>{intro.intro}</p>}
      {tools}
      <div className={styles.grid} data-columns={columns}>
        {pathways.map((path) => {
          const Icon = icons[path.icon];
          const open = active === path.id;
          const count = path.children.length;
          const id = "path-" + path.slug;
          return (
            <Fragment key={path.id}>
              <button
                type="button"
                className={styles.card}
                id={id}
                aria-expanded={open}
                aria-controls={open ? id + "-topics" : undefined}
                onClick={(event) => {
                  const button = event.currentTarget;
                  if (!open)
                    requestAnimationFrame(() => {
                      // Folding a taller panel above can move the new selection off screen.
                      if (button.getBoundingClientRect().top < 80)
                        button.scrollIntoView({
                          block: "start",
                          behavior: "instant",
                        });
                    });
                  setActive(open ? null : path.id);
                  history.replaceState(
                    history.state,
                    "",
                    open ? "#choose-a-path" : "#" + id,
                  );
                }}
              >
                <span className={styles.symbol} data-icon={path.icon}>
                  <Icon size={23} aria-hidden />
                </span>
                <span className={styles.title}>
                  {path.header.trim() && (
                    <span className={styles.label}>{path.header}</span>
                  )}
                  <strong>{path.title}</strong>
                </span>
                <span className={styles.description}>
                  {path.shortDescription}
                </span>
                <span className={styles.count}>
                  {tools
                    ? open
                      ? "Hide topics"
                      : "Explore"
                    : count
                      ? `${count} ${count === 1 ? "topic" : "topics"}`
                      : "Get in touch"}
                </span>
                <ChevronDown className={styles.chevron} size={19} aria-hidden />
              </button>
              {open && (
                <div
                  key={path.id}
                  id={id + "-topics"}
                  role="region"
                  aria-label={path.title}
                  className={styles.topics}
                >
                  {count ? (
                    path.children.map((item) => (
                      <Link
                        href={
                          tools
                            ? "/care/guides/" + item.slug
                            : carePathwayHref(path, item)
                        }
                        key={item.id}
                      >
                        <strong>{item.title}</strong>
                        <ArrowRight size={18} aria-hidden />
                        {item.shortDescription && (
                          <span>{item.shortDescription}</span>
                        )}
                      </Link>
                    ))
                  ) : (
                    <p>
                      Resources for {path.title} are coming soon.{" "}
                      <a href="mailto:cares@masca.org.au">Email MASCA Cares</a>
                    </p>
                  )}
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
