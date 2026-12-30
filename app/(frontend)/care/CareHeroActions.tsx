"use client";
import { ArrowDown } from "lucide-react";
import type { MouseEvent } from "react";
import { scrollBehavior } from "./scrollBehavior";
import styles from "./care.module.css";

function jump(event: MouseEvent<HTMLAnchorElement>) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (!event.currentTarget.getAttribute("href")?.startsWith("#")) return;
  const { hash } = event.currentTarget;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (location.hash !== hash) history.pushState(null, "", hash);
  target.focus({ preventScroll: true });
  target.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

export default function CareHeroActions({
  primary,
  secondary,
  secondaryUrl,
}: {
  primary: string;
  secondary: string;
  secondaryUrl: string;
}) {
  return (
    <div className={styles.actions}>
      <a href="#choose-a-path" onClick={jump}>
        {primary}
        <ArrowDown size={16} aria-hidden />
      </a>
      <a href={secondaryUrl} onClick={jump}>
        {secondary}
      </a>
    </div>
  );
}
