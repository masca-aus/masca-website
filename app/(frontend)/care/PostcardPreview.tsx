"use client";
import Link from "next/link";
import { RotateCw, TramFront } from "lucide-react";
import { useState, useEffect, useRef, type CSSProperties } from "react";
import { stateStamps, WhatsAppIcon, LandmarkArt } from "./StateCommunities";
import { Wording } from "./Guides";
import { scenes } from "./PostcardScenes";
import "./postcard-preview.css";
import styles from "./care.module.css";
const notes = [
  "Coming on your own? Try asking in the group chat, “Is anyone going to the next event?”",
  "New to Brisbane? Say hello in the group chat and ask who else is settling in this week.",
  "Looking for familiar faces in Sydney? Ask if anyone from your campus is going to the next meetup.",
  "Settling into Perth? Ask the group for a favourite spot to grab lunch near campus.",
  "New to Adelaide? Check Instagram for the next gathering. You’re welcome to come along on your own.",
  "Just arrived in Canberra? Introduce yourself and see who else is new to your campus.",
];
function safeLink(value: string, host: string) {
  if (!value) return true;
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      [host, "www." + host].includes(u.hostname) &&
      u.pathname.length > 1 &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}
export default function PostcardPreview() {
  const [drafts, setDrafts] = useState(() =>
    stateStamps.map((s, i) => ({
      ...s,
      note: notes[i],
      whatsappUrl: s.whatsappUrl || "",
    })),
  );
  const [index, select] = useState(0);
  const [editing, edit] = useState(false);
  const [sandbox, enable] = useState(false);
  const [back, flip] = useState(false);
  const card = useRef<HTMLButtonElement>(null);
  const s = drafts[index];
  function update(key: "note" | "instagramUrl" | "whatsappUrl", value: string) {
    setDrafts((old) =>
      old.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  }
  const valid = drafts.every(
    (d) =>
      d.note.trim() &&
      (d.instagramUrl || d.whatsappUrl) &&
      safeLink(d.instagramUrl, "instagram.com") &&
      safeLink(d.whatsappUrl, "chat.whatsapp.com"),
  );
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem("cares-cards") || "[]");
        setDrafts((old) =>
          old.map((s, i) => {
            const card = saved[i];
            return card &&
              safeLink(card.instagramUrl, "instagram.com") &&
              safeLink(card.whatsappUrl, "chat.whatsapp.com")
              ? {
                  ...s,
                  note: card.note,
                  instagramUrl: card.instagramUrl,
                  whatsappUrl: card.whatsappUrl,
                }
              : s;
          }),
        );
      } catch {}
      if (
        new URLSearchParams(location.search).get("editor") === "communities"
      ) {
        const code = new URLSearchParams(location.search).get("state");
        select(
          Math.max(
            0,
            stateStamps.findIndex((stamp) => stamp.code === code),
          ),
        );
        enable(true);
        edit(true);
        flip(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  function replay() {
    const tram = card.current?.querySelector(".tram");
    if (!tram) return;
    tram.classList.remove("run");
    tram.getBoundingClientRect();
    tram.classList.add("run");
  }
  useEffect(() => {
    if (index !== 0 || back || !card.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        replay();
        observer.disconnect();
      }
    });
    observer.observe(card.current);
    return () => observer.disconnect();
  }, [index, back]);
  if (!editing)
    return (
      <section
        id="communities"
        className={styles.communities}
        aria-labelledby="community-title"
      >
        <div className={`container ${styles.section}`}>
          <h2 id="community-title">
            <Wording id="s3" field="title">
              Find your people
            </Wording>
          </h2>
          <p>
            <Wording id="s3" field="description">
              Choose your state or territory to connect with Malaysian students
              nearby.
            </Wording>
          </p>
          {sandbox && (
            <button
              className="underline"
              onClick={() => {
                edit(true);
                flip(true);
              }}
            >
              Return to editor
            </button>
          )}
          <div className={styles.stamps}>
            {drafts.map((d, i) => (
              <article key={d.code} aria-labelledby={`state-${d.code}`}>
                <div
                  className={styles.print}
                  style={
                    { "--ink": d.colour, "--tilt": d.rotation } as CSSProperties
                  }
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
                <h3 id={`state-${d.code}`}>
                  {d.code === "ACT" ? d.code : d.name}
                  <span>{d.city}</span>
                </h3>
                <p>{d.note}</p>
                <div className={styles.socials}>
                  {d.instagramUrl && (
                    <a
                      href={d.instagramUrl}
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
                  {d.whatsappUrl && (
                    <a
                      href={d.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`WhatsApp · MASCA ${d.name}`}
                    >
                      <WhatsAppIcon /> WhatsApp
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  return (
    <section
      id="communities"
      aria-label="State communities"
      className="care-postcards bg-blue-50"
    >
      <div className="board">
        <section className="editor">
          <Link
            prefetch={false}
            href="/admin/collections/care-pathways?resource=communities"
          >
            ← Communities
          </Link>
          <h2>Community postcards</h2>
          <p>Changes apply to this browser only.</p>
          <div className="picker">
            {drafts.map((d, i) => (
              <button
                type="button"
                key={d.code}
                title={d.name}
                aria-label={d.name}
                aria-pressed={index === i}
                onClick={() => {
                  select(i);
                  flip(true);
                }}
              >
                <span style={{ color: d.colour }}>
                  <LandmarkArt stamp={d} />
                </span>
                {d.code}
              </button>
            ))}
          </div>
          <div>
            <h3 aria-live="polite">
              {s.name} · {s.city}
            </h3>

            <label>
              Welcome note · {s.note.length}/110
              <textarea
                rows={4}
                maxLength={110}
                value={s.note}
                onFocus={() => flip(true)}
                onChange={(e) => update("note", e.target.value)}
              />
            </label>
            <label>
              Instagram
              <input
                type="url"
                value={s.instagramUrl}
                onChange={(e) => update("instagramUrl", e.target.value.trim())}
              />
            </label>
            <label>
              WhatsApp group
              <input
                type="url"
                value={s.whatsappUrl}
                onChange={(e) => update("whatsappUrl", e.target.value.trim())}
              />
            </label>
            {!valid && (
              <p role="alert">
                Each community needs a note and at least one valid Instagram or
                WhatsApp group link.
              </p>
            )}
            <button
              disabled={!valid}
              onClick={() => {
                try {
                  localStorage.setItem(
                    "cares-cards",
                    JSON.stringify(
                      drafts.map(({ note, instagramUrl, whatsappUrl }) => ({
                        note,
                        instagramUrl,
                        whatsappUrl,
                      })),
                    ),
                  );
                } catch {
                  alert("Could not save changes.");
                  return;
                }
                edit(false);
                flip(false);
              }}
            >
              Preview on page
            </button>
          </div>
        </section>
        <figure style={{ "--ink": s.colour } as CSSProperties}>
          <button
            ref={card}
            className="postcard"
            aria-pressed={back}
            aria-label={
              back ? "Show illustration" : "Read " + s.name + " postcard"
            }
            aria-describedby="card-description"
            onClick={() => flip(!back)}
          >
            <span className="sheet" aria-hidden="true">
              <span className="paper front">
                <span className="greeting">
                  SALAM DARI <b>{s.city}</b>
                </span>
                {scenes[index]}
                <span className="caption">
                  <b>{s.code}</b>
                  {s.landmark}
                </span>
              </span>
              <span className="paper reverse">
                <span className="message">
                  <span className="script">Dear friend,</span>
                  {s.note}
                </span>
                <span className="address">
                  <span className="mark">
                    MASCA
                    <br />♡<br />
                    {s.code}
                  </span>
                  <span className="to">
                    To a Malaysian student finding their feet in {s.name}
                  </span>
                  <span className="script">
                    Salam, <br />
                    MASCA {s.name}
                  </span>
                </span>
              </span>
            </span>
          </button>
          <span id="card-description" className="sr-only" aria-live="polite">
            {back ? s.note : s.landmark}
          </span>
          <figcaption className="controls">
            <button onClick={() => flip(!back)}>
              <RotateCw size={16} />
              {back ? "Show illustration" : "Read postcard"}
            </button>
            {!index && !back && (
              <button className="replay" onClick={replay}>
                <TramFront size={16} />
                Replay tram
              </button>
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
