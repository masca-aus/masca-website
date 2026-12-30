import { type CSSProperties, useId } from "react";
import type { Postcard } from "@/features/care/postcards";
import { stateStamps } from "@/features/care/stamps";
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

export function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M20.52 3.48A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.87 11.87 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.43-8.43ZM12.05 21.8h-.01a9.88 9.88 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.89-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.89-9.88 9.89Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.89-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.06 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"
      />
    </svg>
  );
}
