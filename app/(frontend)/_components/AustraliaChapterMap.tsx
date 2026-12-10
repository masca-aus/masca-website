"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Camera, Globe, Pause, Play } from "lucide-react";
import { STATES } from "@/utils/states";
import styles from "./AustraliaChapterMap.module.css";
import { photoCredits } from "./stateLandmarks";

// Coordinates are in the source map's 460 × 420 viewBox. Markers indicate
// each listed capital. CSS anchors the dot (not the label) at this point.
const chapterMarkers = [
  { code: "WA", x: 33, y: 256 },
  { code: "SA", x: 286, y: 296 },
  { code: "TAS", x: 380, y: 405 },
  { code: "VIC", x: 350, y: 338 },
  { code: "ACT", x: 399, y: 301 },
  { code: "NSW", x: 423, y: 281 },
  { code: "QLD", x: 443, y: 198 },
] as const;

// Chapter accounts supplied by MASCA or checked against chapter sources.
const chapterInstagram: Record<string, string> = {
  NSW: "masca_nsw",
  VIC: "masca_victoria",
  QLD: "masca_qld",
  WA: "masca_westernaustralia",
  SA: "aumsa_adelaide",
  ACT: "mso_anu",
  TAS: "mss.tasmania",
};

const chapterWhatsApp: Partial<Record<string, { name: string; href: string }>> = {
  NSW: {
    name: "Malaysian Students in NSW",
    href: "https://chat.whatsapp.com/HqM28hI9dRRHJzIYNxKPr4",
  },
  QLD: {
    name: "Malaysian Students in QLD",
    href: "https://chat.whatsapp.com/KKZRG1FKQr1GetSIbuKIu8",
  },
  VIC: {
    name: "Malaysian Students in VIC",
    href: "https://chat.whatsapp.com/LiCRPBwwjErC2p0Bln5I5R",
  },
  WA: {
    name: "Malaysian Students in WA",
    href: "https://chat.whatsapp.com/JAAPvfgovmN63xTaQR85Sh",
  },
  ACT: {
    name: "MSO@ANU | Malaysians in ACT",
    href: "https://chat.whatsapp.com/DpUFRnCq8SVFT40PzUH326",
  },
};

// Single-MSO states link directly to their student organisation.
const localOrganisations: Record<string, string> = {
  SA: "AUMSA",
  ACT: "MSO ACT",
  TAS: "MSST",
};

export default function AustraliaChapterMap({ selectedCode, onSelectedCodeChange }: { selectedCode: string; onSelectedCodeChange: (code: string, automatic?: boolean) => void }) {
  const [isMapReady, setIsMapReady] = useState(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [isRotating, setIsRotating] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  useEffect(() => {
    if (!isMapReady) return;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1000;
    const timer = window.setTimeout(() => setHasEntered(true), duration);
    return () => window.clearTimeout(timer);
  }, [isMapReady]);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const respectMotionPreference = () => {
      if (preference.matches) setIsRotating(false);
    };
    const updateVisibility = () => setIsPageVisible(!document.hidden);
    respectMotionPreference();
    updateVisibility();
    preference.addEventListener("change", respectMotionPreference);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      preference.removeEventListener("change", respectMotionPreference);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!hasEntered || !isRotating || isHovered || hasFocus || !isPageVisible) return;
    const timer = window.setTimeout(() => {
      const currentIndex = chapterMarkers.findIndex(({ code }) => code === selectedCode);
      onSelectedCodeChange(chapterMarkers[(currentIndex + 1) % chapterMarkers.length].code, true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [selectedCode, hasEntered, isRotating, isHovered, hasFocus, isPageVisible, onSelectedCodeChange]);

  const selectState = (code: string) => {
    setIsRotating(false);
    onSelectedCodeChange(code);
  };
  const activeMarker = chapterMarkers.find(({ code }) => code === selectedCode) ?? chapterMarkers[0];
  const selected = STATES.find((state) => state.code === selectedCode) ?? STATES[0];
  const instagramHandle = chapterInstagram[selected.code];
  const whatsappCommunity = chapterWhatsApp[selected.code];
  const organisation = localOrganisations[selected.code] ?? `MASCA ${selected.name}`;

  return (
    <div
      className={styles.module}
      data-ready={isMapReady}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={() => setIsHovered(false)}
      onFocusCapture={(event) => setHasFocus(!event.target.hasAttribute("data-tour-toggle"))}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
      }}
    >
      <div className={styles.mapFrame}>
        <div className={styles.mapCanvas}>
          <Image
            src="/australia-states.svg"
            alt=""
            aria-hidden="true"
            width={460}
            height={420}
            className={styles.mapImage}
            loading="eager"
            onLoad={() => setIsMapReady(true)}
            onError={() => setIsMapReady(true)}
          />
          <span
            className={styles.activeMarker}
            style={{ left: `${(activeMarker.x / 460) * 100}%`, top: `${(activeMarker.y / 420) * 100}%` }}
            aria-hidden="true"
          />
          {chapterMarkers.map(({ code, x, y }) => {
            const chapter = STATES.find((state) => state.code === code);
            if (!chapter) return null;
            return (
              <button
                key={code}
                type="button"
                className={`${styles.pin} ${selectedCode === code ? styles.pinSelected : ""}`}
                style={{ left: `${(x / 460) * 100}%`, top: `${(y / 420) * 100}%` }}
                aria-label={`Show ${chapter.name}, ${chapter.capital}`}
                aria-pressed={selectedCode === code}
                title={`${chapter.name} · ${chapter.capital}`}
                onClick={() => selectState(code)}
              >
                <span className={styles.pinDot} />
                <span className={styles.pinLabel}>{code}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={styles.selectedCard} aria-live={isRotating ? "off" : "polite"}>
        <div key={selected.code} className={styles.selectedDetails}>
          <strong>{selected.name}</strong>
          <small>{localOrganisations[selected.code] ? `${organisation} · ` : ""}{selected.capital}</small>
        </div>
        <div className={styles.actions}>
          {selected.code === "NSW" && (
            <a
              className={styles.websiteLink}
              href="https://www.mascansw.com.au/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open MASCA New South Wales website"
            >
              <Globe size={17} aria-hidden="true" />
              <span>Website</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
          {instagramHandle ? (
            <a
              href={`https://www.instagram.com/${instagramHandle}/`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${organisation} on Instagram, @${instagramHandle}`}
            >
              <Camera size={17} aria-hidden="true" />
              <span>Instagram</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ) : <span className={styles.pendingLink}>Instagram link pending</span>}
          {whatsappCommunity && (
            <a
              href={whatsappCommunity.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Join ${whatsappCommunity.name} on WhatsApp`}
            >
              {/* WhatsApp mark from Simple Icons. */}
              <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
              </svg>
              <span>WhatsApp</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
      <button
        type="button"
        className={styles.rotationToggle}
        data-tour-toggle
        aria-label={isRotating ? "Pause automatic state rotation" : "Resume automatic state rotation"}
        onClick={() => setIsRotating((rotating) => !rotating)}
      >
        {isRotating ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
        <span>{isRotating ? "Pause tour" : "Resume tour"}</span>
      </button>
      <details className={styles.photoCredits}>
        <summary>Photo credits</summary>
        <div className={styles.creditContent}>
        <ul>
          {photoCredits.map((photo) => (
            <li key={photo.source}>
              <a href={photo.source} target="_blank" rel="noopener noreferrer">{photo.name}</a>
              {` — ${photo.author} · `}
              <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a>
            </li>
          ))}
        </ul>
        <p>Via Wikimedia Commons. Resized and converted to WebP; displayed with a faded colour treatment and responsive cropping. Each photograph retains its linked licence.</p>
        </div>
      </details>
      <div className={styles.chapterList} aria-label="Choose a state or territory">
        {STATES.map((state) => <button key={state.code} type="button" onClick={() => selectState(state.code)} aria-pressed={selectedCode === state.code}>{state.code}</button>)}
      </div>
    </div>
  );
}
