import {Wording} from "./Guides"
import { Download, Phone, UserPlus } from "lucide-react";
import { dialable, type PublicCarePage, type PublicHelpline } from "@/features/care/publicCarePage";
import styles from "./care.module.css";

export default function CareHelplines({
  intro,
  helplines,
  offlineCard,
}: {
  intro: PublicCarePage["helplinesIntro"];
  helplines: PublicHelpline[];
  offlineCard: PublicCarePage["offlineCard"];
}) {
  return (
    <section aria-labelledby="helplines-heading" className="bg-blue-50">
      <div className={`container ${styles.section} ${styles.help}`}>
        <div>
          <span className={styles.label}>{intro.eyebrow}</span>
          <h2 id="helplines-heading">{process.env.VERCEL_ENV==="preview"?<Wording id="s1" field="title">{intro.heading}</Wording>:intro.heading}</h2>
          <p>{process.env.VERCEL_ENV==="preview"?<Wording id="s1" field="description">{intro.intro}</Wording>:intro.intro}</p>
          <details>
            <summary>
              <Download size={17} aria-hidden />
              {offlineCard.heading}
            </summary>
            <p>{offlineCard.text}</p>
            <a href={offlineCard.url} target="_blank" rel="noopener">
              {offlineCard.buttonLabel} ↗
            </a>
          </details>
        </div>
        <ul>
          {[...helplines]
            .sort((a, b) => Number(b.urgent) - Number(a.urgent))
            .map((line) => (
              <li key={line.id} data-urgent={line.urgent}>
                <div>
                  {line.category && <span className={styles.label}>{line.category}</span>}
                  <h3>{line.name}</h3>
                  {line.description && <p>{line.description}</p>}
                </div>
                <a className={styles.call} href={`tel:${dialable(line.phone)}`}>
                  <Phone size={16} aria-hidden />
                  {line.phone}
                  <span className="sr-only">, call {line.name}</span>
                </a>
                <a
                  className={styles.save}
                  href={`/care/contacts/${encodeURIComponent(line.id)}`}
                  download
                  title="Save contact"
                >
                  <UserPlus size={18} aria-hidden />
                  <span className="sr-only">Save contact for {line.name}</span>
                </a>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}
