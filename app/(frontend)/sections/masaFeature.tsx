import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, CalendarPlus } from "lucide-react";
import { masa } from "@/features/masa/event";
import styles from "./masaFeature.module.css";

// The approved mark is seven identical bars in 15-degree increments, with the blue bar on top.
const fanColors = ["#f6a745", "#ee7f3e", "#e35233", "#d4232e", "#c9466c", "#a55b99", "#6968dc"];

export default function MasaFeature() {
  return (
    <section id="masa-2027" data-masa-home className={styles.feature} aria-labelledby="masa-feature-heading">
      <div className={styles.hero}>
        <div className={styles.intro}>
          <p className={styles.edition}>MASCA’s flagship assembly</p>
          <h1 id="masa-feature-heading">MASA <span>2027</span></h1>
          <p className={styles.fullName}>{masa.name}</p>
          <p className={styles.description}>Students, graduates and industry leaders explore how their experiences in Australia can shape what comes next in Malaysia.</p>
          <div className={styles.details}>
            <time dateTime="2027-01-31">{masa.date}</time>
            <span>{masa.venue}, Kuala Lumpur</span>
          </div>
          <div className={styles.actions}>
            <Link href="/masa" className={styles.primary}>Explore MASA 2027 <ArrowRight size={18} aria-hidden /></Link>
            <a href={masa.calendar} download className={styles.calendar}><CalendarPlus size={17} aria-hidden /> Save the date</a>
          </div>
        </div>
        <figure className={styles.venue}>
          <Image className={styles.facade} src="/masa/venue/museum-facade.webp" alt="The glass and steel façade of Sasana Kijang in Kuala Lumpur."
            fill sizes="(max-width: 760px) 100vw, 54vw" preload />
          <svg className={styles.mark} viewBox="0 0 790 790" width={790} height={790} aria-hidden="true">
            <g className={styles.fan}>
              {fanColors.map((color, index) => (
                <rect key={color} x={47} y={369} width={696} height={52} fill={color}
                  style={{ "--rest-angle": `${-90 + 15 * index}deg` } as CSSProperties} />
              ))}
            </g>
          </svg>
          <figcaption><Link href="/masa#museum-facade">Photo by Vano111ru</Link></figcaption>
        </figure>
      </div>

      <nav className={styles.eventNav} aria-label="Assembly links">
        <div className={styles.container}>
          <Link href="/masa#programme">Programme <ArrowUpRight size={18} aria-hidden /></Link>
          <Link href="/masa#venue">Venue and directions <ArrowUpRight size={18} aria-hidden /></Link>
          <a href="#states">Find your MASCA chapter <ArrowDown size={18} aria-hidden /></a>
        </div>
      </nav>

      <div className={styles.theme}>
        <div className={styles.themeCopy}>
          <p className={styles.eyebrow}>The 2027 theme</p>
          <h2>Unpack</h2>
          <p className={styles.question}>What are you bringing home from Australia?</p>
          <p className={styles.description}>The proposed programme includes five breakout conversations, a career fair and MASCA’s 25th-anniversary dinner.</p>
          <Link href="/masa#programme" className={styles.textLink}>View the programme <ArrowRight size={17} aria-hidden /></Link>
        </div>
        <figure className={styles.students}>
          <div className={styles.studentPhoto}>
            <Image src="/community/anls-2025-community-2.webp"
              alt="Students in conversation at the 2025 Australian Network Leaders’ Summit."
              fill sizes="(max-width: 760px) 90vw, 44vw" />
          </div>
          <figcaption>ANLS 2025, the summit that became MASA</figcaption>
        </figure>
      </div>
    </section>
  );
}
