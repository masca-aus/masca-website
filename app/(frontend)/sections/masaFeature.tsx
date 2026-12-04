import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarPlus } from "lucide-react";
import { masa } from "@/features/masa/event";
import styles from "./masaFeature.module.css";

export default function MasaFeature() {
  return (
    <section id="masa-2027" className={styles.feature} aria-labelledby="masa-feature-heading">
      <div className={styles.inner}>
        <div className={styles.invitation}>
          <p className={styles.edition}>MASA 2027 <span>Flagship assembly</span></p>
          <h2 id="masa-feature-heading">What are you bringing home <em>from Australia?</em></h2>
          <p className={styles.description}>Meet fellow students and alumni at the {masa.name}. The proposed programme includes five breakout conversations, a career fair and MASCA’s 25th-anniversary dinner.</p>
          <p className={styles.when}><time dateTime="2027-01-31">{masa.date}</time><span>{masa.venue}, Kuala Lumpur</span></p>
          <div className={styles.actions}>
            <Link href="/masa" className={styles.primary}>Explore the assembly <ArrowRight size={17} aria-hidden /></Link>
            <a href={masa.calendar} download className={styles.calendar}><CalendarPlus size={17} aria-hidden /> Save the date</a>
          </div>
        </div>
        <figure className={styles.photo}>
          <Image className={styles.scene} src="/community/anls-2025-community-2.webp" fill
            sizes="(max-width: 760px) 90vw, (max-width: 1439px) 44vw, 620px"
            alt="Students in conversation at the 2025 Australian Network Leaders’ Summit." />
          <Image className={styles.mark} src="/masa/logo.svg#on-dark" width={210} height={210} alt="" unoptimized />
          <figcaption>ANLS 2025, the summit that became MASA.</figcaption>
        </figure>
      </div>
    </section>
  );
}
