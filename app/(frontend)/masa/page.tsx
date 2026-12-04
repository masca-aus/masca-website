import Image from "next/image";
import { ArrowDown, ArrowDownToLine, ArrowUpRight, CalendarDays, ChevronDown, Mail, MapPin } from "lucide-react";
import { affiliates, masa, questionEmail, strategicPartners, tracks } from "@/features/masa/event";
import { pageMetadata } from "@/utils/seo";
import styles from "./masa.module.css";
import VenuePhotos from "./VenuePhotos";

const meta = pageMetadata({
  title: "MASA 2027 | Malaysian Australian Student Assembly",
  description: "What are you bringing home from Australia? Join MASA on Sunday 31 January 2027 at Sasana Kijang in Kuala Lumpur to unpack student life abroad and what comes next.",
  path: "/masa",
});
const shareImage = { url: "/masa/event-card.jpg", width: 1200, height: 630, alt: "MASA 2027 at Sasana Kijang, Kuala Lumpur, on 31 January." };
export const metadata = {
  ...meta,
  openGraph: { ...meta.openGraph, images: [shareImage] },
  twitter: { ...meta.twitter, images: [shareImage] },
};

const programme = [
  ["1.00 pm", "Doors open", "Registration and refreshments."],
  ["2.00 pm", "Unpack Australia", "Welcome, keynote and a plenary on what we take home from studying abroad."],
  ["4.00 pm", "Unpack Malaysia", "Five breakout conversations, each looking at a different part of life and work in Malaysia."],
  ["5.30 pm", "Career fair", "Meet employers and explore pathways from university into work."],
] as const;

function OrganisationList({ group }: { group: "partners" | "affiliates" }) {
  const organisations = group === "partners" ? strategicPartners : affiliates;

  return (
    <ul className={styles.organisations} data-group={group}>
      {organisations.map(({ name, logo }) => (
        <li key={logo}>
          <div className={styles.logoSlot}>
            <Image src={`/masa/${group}/${logo}`} alt="" fill unoptimized />
          </div>
          <span>{name}</span>
        </li>
      ))}
    </ul>
  );
}

export default function MasaPage() {
  return (
    <main id="main" className={styles.page}>
      <section className={styles.hero} aria-labelledby="masa-heading">
        <Image className={styles.backdrop} src="/masa/venue/museum-facade.webp" alt="" fill sizes="100vw" loading="eager" />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>MASCA’s flagship event</p>
            <h1 id="masa-heading">MASA <span>2027</span></h1>
            <p className={styles.assemblyName}>{masa.name}</p>
            <div className={styles.dateline}>
              <time dateTime="2027-01-31">{masa.date}</time>
              <a href="#venue">{masa.venue}, Kuala Lumpur <ArrowDown size={14} aria-hidden /></a>
            </div>
            <div className={styles.actions}>
              <a className={styles.primary} href={masa.calendar} download><CalendarDays size={18} aria-hidden /> Save the date</a>
              <a className={styles.secondary} href="#programme">Explore the programme <ArrowDown size={17} aria-hidden /></a>
            </div>
          </div>
          <picture className={styles.art}>
            <source media="(prefers-reduced-motion: reduce)" srcSet="/masa/logo.svg#on-dark" />
            <Image src="/masa/blue-unfold.svg#on-dark" width={790} height={790} unoptimized loading="eager" alt="MASA. Seven coloured bars fan out from indigo to amber." />
          </picture>
        </div>
        <a className={styles.photoCredit} href="#museum-facade">Sasana Kijang · Photo by Vano111ru</a>
      </section>

      <section id="programme" className={styles.band}>
        <header className={styles.sectionIntro}>
          <p className={styles.eyebrow}>The 2027 programme</p>
          <h2 className={styles.themeTitle}>Unpack</h2>
          <p className={styles.themeQuestion}>What are you bringing home from Australia?</p>
          <p>Students, graduates and industry leaders meet in Kuala Lumpur to share what they’ve learned abroad and explore where it fits back home.</p>
        </header>
        <div>
          <p className={styles.scheduleNote}>Proposed schedule · Malaysia time (UTC+8)</p>
          <ol className={styles.schedule}>
            {programme.map(([time, name, detail]) => (
              <li key={time}><span className={styles.time}>{time}</span><div><h3>{name}</h3><p>{detail}</p></div></li>
            ))}
            <li className={styles.dinner}>
              <span className={styles.time}>8.00 pm</span>
              <div>
                <h3>MASCA25 networking dinner</h3>
                <p>Celebrate 25 years of MASCA over dinner with students and alumni. The evening closes at 10.00&nbsp;pm.</p>
              </div>
              <span aria-hidden="true" className={styles.dinnerYear}>25</span>
            </li>
          </ol>
        </div>
      </section>

      <section id="conversations" className={styles.conversations}>
        <div className={styles.band}>
          <header className={styles.sectionIntro}>
            <h2>Bring a question <span className={styles.accent}>to MASA.</span></h2>
            <p>Choose a proposed breakout track and email a question for its moderator. You can take part from Australia, too.</p>
            <a className={styles.textLink} href={questionEmail()}><Mail size={16} aria-hidden /> Email a general question</a>
          </header>
          <div className={styles.tracks}>
            {tracks.map(({ name, question }) => (
              <details key={name}>
                <summary><span>{name}</span><ChevronDown size={20} aria-hidden /></summary>
                <div className={styles.trackBody}><p>{question}</p><a href={questionEmail(name)}>Email a question about this track <ArrowUpRight size={15} aria-hidden /></a></div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="venue" className={styles.band}>
        <header className={styles.sectionIntro}>
          <h2>See you in <span className={styles.accent}>Kuala Lumpur.</span></h2>
          <p>Registration details and dinner booking information will be added here when confirmed.</p>
          <a className={styles.textLink} href="/masa/event-card.jpg" download><ArrowDownToLine size={16} aria-hidden /> Download the event card</a>
        </header>
        <div className={styles.venue}>
          <MapPin size={24} aria-hidden />
          <h3>{masa.venue}</h3>
          <p>Bank Negara Malaysia<br />{masa.address}</p>
          <div className={styles.actions}><a className={styles.secondary} href={masa.directions}>Get directions <ArrowUpRight size={15} aria-hidden /></a><a className={styles.secondary} href={masa.venueGuide}>Venue information <ArrowUpRight size={15} aria-hidden /></a></div>
          <a className={styles.contact} href={`mailto:${masa.email}`}>{masa.email}</a>
        </div>
        <VenuePhotos />
      </section>
      <section className={styles.directory} aria-labelledby="masa-partners">
        <h2 id="masa-partners">Strategic partners</h2>
        <OrganisationList group="partners" />
      </section>

      <section className={styles.directory} aria-labelledby="masca-affiliates">
        <h2 id="masca-affiliates">MASCA affiliates</h2>
        <p>A selection of Malaysian student organisations in MASCA’s network across Australia.</p>
        <OrganisationList group="affiliates" />
      </section>
    </main>
  );
}
