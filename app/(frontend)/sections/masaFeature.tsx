import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, CalendarPlus } from "lucide-react";
import { masa } from "@/features/masa/event";
import styles from "./masaFeature.module.css";

export default function MasaFeature() {
  return (
    <section id="masa-2027" className={styles.feature} aria-labelledby="masa-feature-heading">
      <div className={styles.stage}>
        <figure className={styles.photo}>
          <Image src="/community/anls-2025-community-2.webp" alt="Students in conversation at the 2025 Australian Network Leaders’ Summit."
            fill sizes="(max-width: 700px) 100vw, 62vw" preload />
          <figcaption>ANLS 2025, the summit that became MASA</figcaption>
        </figure>
        <div className={styles.stageInner}>
          <div className={styles.invitation}>
            <p className={styles.edition}>MASCA’s flagship event</p>
            <h1 id="masa-feature-heading">MASA <span>2027</span></h1>
            <p className={styles.fullName}>{masa.name}</p>
            <div className={styles.details}>
              <time dateTime="2027-01-31">{masa.date}</time>
              <Link href="/masa#venue">{masa.venue}, Kuala Lumpur</Link>
            </div>
            <div className={styles.actions}>
              <Link href="/masa" className={styles.primary}>Explore the assembly <ArrowRight size={18} aria-hidden /></Link>
              <a href={masa.calendar} download className={styles.calendar}><CalendarPlus size={17} aria-hidden /> Save the date</a>
            </div>
          </div>
          <picture className={styles.mark}>
            <source media="(prefers-reduced-motion: reduce)" srcSet="/masa/logo.svg#on-dark" />
            <Image src="/masa/blue-unfold.svg#on-dark" width={790} height={790} alt="" unoptimized loading="eager" />
          </picture>
        </div>
      </div>
      <div className={styles.programme}>
        <div className={styles.programmeInner}>
          <div className={styles.theme}>
            <p>The 2027 theme</p>
            <h2>Unpack</h2>
          </div>
          <div className={styles.question}>
            <p>What are you bringing home from Australia?</p>
            <p className={styles.highlights}>The proposed programme includes five breakout conversations, a career fair and MASCA’s 25th-anniversary dinner.</p>
            <Link href="/masa#programme">View the programme <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <a className={styles.chapter} href="#states">Find your MASCA chapter <ArrowDown size={16} aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}
