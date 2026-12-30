"use client";

import { Fragment, useEffect, useState } from "react";
import styles from "./care.module.css";
import { scrollBehavior } from "./scrollBehavior";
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
import { path as guidePath } from "@/features/care/library";
export type PublicCarePathway = {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  icon: CarePathwayIcon;
  children: PublicCarePathway[];
};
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
      tabIndex={-1}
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
          const id = "path-" + path.slug;
          return (
            <Fragment key={path.id}>
              <button
                type="button"
                className={styles.card}
                id={id}
                aria-expanded={open}
                aria-controls={id + "-topics"}
                onClick={(event) => {
                  const button = event.currentTarget;
                  if (!open) {
                    // On narrow screens, earlier rows can still be folding
                    // after a quick switch. Aim for the card's final position.
                    const bounds = button.getBoundingClientRect();
                    let top = bounds.top;
                    for (const panel of button.parentElement!.querySelectorAll<HTMLElement>(
                      '[role="region"]',
                    )) {
                      if (panel.offsetTop < button.offsetTop)
                        top -= panel.offsetHeight;
                    }
                    const inset = parseFloat(
                      getComputedStyle(button).scrollMarginTop,
                    );
                    if (
                      top < inset ||
                      top + bounds.height + inset > window.innerHeight
                    ) {
                      window.scrollBy({
                        top: top - inset,
                        behavior: scrollBehavior(),
                      });
                    }
                  }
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
                  <strong>{path.title}</strong>
                </span>
                <span className={styles.description}>
                  {path.shortDescription}
                </span>
                <span className={styles.count}>
                  {open ? "Hide topics" : "Explore"}
                </span>
                <ChevronDown className={styles.chevron} size={19} aria-hidden />
              </button>
              <div
                className={styles.panel}
                id={id + "-topics"}
                role="region"
                aria-label={path.title}
                inert={!open}
              >
                <div>
                  <div className={styles.topics}>
                    {path.children.map((item) => (
                      <Link href={guidePath(item.slug)} key={item.id}>
                        <strong>{item.title}</strong>
                        <ArrowRight size={18} aria-hidden />
                        {item.shortDescription && (
                          <span>{item.shortDescription}</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
