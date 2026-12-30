import { type CSSProperties, useId } from "react";
import type { Postcard } from "@/app/cares-cms-preview/postcards";
import { stateStamps, WhatsAppIcon } from "./StateCommunities";
import { scenes } from "./PostcardScenes";
import styles from "./care.module.css";

export function Stamp({ index: i }: { index: number }) {
  const d = stateStamps[i];
  return (
    <div
      className={styles.print}
      style={{ "--ink": d.colour, "--tilt": d.rotation } as CSSProperties}
    >
      <div className={styles.stamp}>
        <div className={styles.frame}>
          <div className={styles.origin}>
            <span>Postcard from</span> Australia
          </div>
          {scenes[i]}
          <div className={styles.caption}>
            <b>{d.code}</b>
            {d.landmark}
          </div>
        </div>
      </div>
      <svg
        className={styles.postmark}
        viewBox="0 0 104 62"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <circle cx="74" cy="31" r="28" strokeWidth="1.5" />
        <circle cx="74" cy="31" r="23" />
        <path d="M2 23q13-6 26 0t26 0M2 30q13-6 26 0t26 0M2 37q13-6 26 0t26 0M58 24h32m-32 14h32" />
        <text
          x="74"
          y="34"
          textAnchor="middle"
          stroke="none"
          fill="currentColor"
        >
          MASCA
        </text>
      </svg>
    </div>
  );
}

export default function CommunityPostcard({
  index,
  card,
  preview = false,
}: {
  index: number;
  card: Postcard;
  preview?: boolean;
}) {
  const d = stateStamps[index];
  const titleId = useId();
  return (
    <article className={styles.postcard} aria-labelledby={titleId}>
      <Stamp index={index} />
      <h3 id={titleId}>
        {d.code === "ACT" ? d.code : d.name}
        <span>{d.city}</span>
      </h3>
      <p>{card.note}</p>
      <div className={styles.socials} inert={preview}>
        {card.instagramUrl && (
          <a
            href={preview ? undefined : card.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram · MASCA ${d.name}`}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              aria-hidden="true"
            >
              <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
              <circle cx="12" cy="12" r="4.4" />
              <circle
                cx="17.6"
                cy="6.5"
                r="1.25"
                fill="currentColor"
                stroke="none"
              />
            </svg>
            Instagram
          </a>
        )}
        {card.whatsappUrl && (
          <a
            href={preview ? undefined : card.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp · MASCA ${d.name}`}
          >
            <WhatsAppIcon /> WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}
