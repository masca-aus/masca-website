"use client";

import { ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { PublicCarePage } from "@/features/care/publicCarePage";
import styles from "./StateCommunities.module.css";

type StateStamp = {
  code: string;
  name: string;
  city: string;
  landmark: string;
  colour: string;
  rotation: string;
  instagramUrl: string;
  whatsappUrl: string | null;
};

export const stateStamps: StateStamp[] = [
  {
    code: "VIC", name: "Victoria", city: "Melbourne", landmark: "Flinders Street Station",
    colour: "#b44748", rotation: "-2.4deg",
    instagramUrl: "https://www.instagram.com/masca_victoria",
    whatsappUrl: "https://chat.whatsapp.com/LiCRPBwwjErC2p0Bln5I5R",
  },
  {
    code: "QLD", name: "Queensland", city: "Brisbane", landmark: "Brisbane City Hall",
    colour: "#aa7540", rotation: "1.8deg",
    instagramUrl: "https://www.instagram.com/masca_qld",
    whatsappUrl: "https://chat.whatsapp.com/KKZRG1FKQr1GetSIbuKIu8",
  },
  {
    code: "NSW", name: "New South Wales", city: "Sydney", landmark: "Sydney Opera House",
    colour: "#507a98", rotation: "-1.4deg",
    instagramUrl: "https://www.instagram.com/masca_nsw",
    whatsappUrl: "https://chat.whatsapp.com/HqM28hI9dRRHJzIYNxKPr4",
  },
  {
    code: "WA", name: "Western Australia", city: "Perth", landmark: "The Bell Tower",
    colour: "#507d72", rotation: "2.1deg",
    instagramUrl: "https://www.instagram.com/masca_westernaustralia",
    whatsappUrl: "https://chat.whatsapp.com/JAAPvfgovmN63xTaQR85Sh",
  },
  {
    code: "SA", name: "South Australia", city: "Adelaide", landmark: "Adelaide Town Hall",
    colour: "#9b654f", rotation: "-1.7deg",
    instagramUrl: "https://www.instagram.com/masca_sa",
    whatsappUrl: null,
  },
  {
    code: "ACT", name: "Australian Capital Territory", city: "Canberra", landmark: "Australian Parliament House",
    colour: "#596b9a", rotation: "1.2deg",
    instagramUrl: "https://www.instagram.com/masca_act",
    whatsappUrl: "https://chat.whatsapp.com/DpUFRnCq8SVFT40PzUH326",
  },
];

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M20.52 3.48A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.87 11.87 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.43-8.43ZM12.05 21.8h-.01a9.88 9.88 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.89-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.89-9.88 9.89Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.4-1.48-.89-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.06 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function LandmarkArt({ stamp }: { stamp: StateStamp }) {
  const ink = stamp.colour;

  return (
    <svg className={styles.landmarkArt} viewBox="0 0 300 168" role="img" aria-label={stamp.landmark}>
      <rect x="3" y="3" width="294" height="162" rx="2" fill="white" fillOpacity=".38" />
      <path d="M18 145H282" stroke={ink} strokeOpacity=".38" strokeWidth="2" />
      {stamp.code === "NSW" ? (
        <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
          <path d="M55 127c5-27 16-51 37-70 21 19 32 43 37 70zM102 127c8-39 23-76 48-104 25 28 40 65 48 104zM174 127c6-25 18-45 35-60 18 15 29 35 35 60z" fill={ink} fillOpacity=".08" strokeWidth="3.5" />
          <path d="M92 57c9 20 15 44 18 70m40-104c1 34 1 68 0 104m59-60c-7 20-12 40-15 60M42 131h216v8H42z" />
          <path d="M30 151c24-6 47-6 70 0s47 6 70 0 47-6 70 0" strokeWidth="2" />
        </g>
      ) : stamp.code === "VIC" ? (
        <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
          <path d="M36 138v-33h34V94h32V83h96v11h32v11h34v33z" fill={ink} fillOpacity=".08" />
          <path d="M36 139h228M40 106h220M74 95h152M104 84h92" />
          <path d="M47 138v-19a7 7 0 0 1 14 0v19m14 0v-19a7 7 0 0 1 14 0v19m14 0v-19a7 7 0 0 1 14 0v19m70 0v-19a7 7 0 0 1 14 0v19m14 0v-19a7 7 0 0 1 14 0v19m14 0v-19a7 7 0 0 1 14 0v19" />
          <path d="M123 83V53h12V42c0-14 6-23 15-30 9 7 15 16 15 30v11h12v30z" fill="white" fillOpacity=".4" />
          <circle cx="150" cy="61" r="9" fill="white" />
          <path d="M150 55v6l5 3M137 84h26M125 43h50M150 12V7" />
          <path d="M52 111h4m24 0h4m24-16h4m80 0h4m24 16h4m24 0h4" strokeWidth="2" />
        </g>
      ) : stamp.code === "QLD" ? (
        <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
          <path d="M42 138v-28h46V99h30V88h64v11h30v11h46v28z" fill={ink} fillOpacity=".08" />
          <path d="M36 139h228M50 111h40m120 0h40M55 119v19m16-19v19m16-19v19m132-19v19m16-19v19m16-19v19" />
          <path d="M103 99 150 75l47 24zM111 100v37m17-37v37m22-37v37m22-37v37m17-37v37M103 112h94" />
          <path d="M126 75V44h48v31M132 44c2-11 8-18 18-23 10 5 16 12 18 23M138 21h24m-12 0V14m0-2v-4" />
          <circle cx="150" cy="57" r="8" fill="white" />
          <path d="M150 52v5l4 2M112 105h76" strokeWidth="2" />
        </g>
      ) : stamp.code === "WA" ? (
        <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
          <path d="m101 138 24-91 25-29 25 29 24 91z" fill={ink} fillOpacity=".07" />
          <path d="m101 138 24-91 25-29 25 29 24 91M117 138l17-89 16-21 16 21 17 89M150 28v110M125 47h50m-54 18h58m-63 18h68m-73 18h78m-83 18h88" />
          <path d="M137 51h26v5c8 4 11 10 12 18l5 7h-60l5-7c1-8 4-14 12-18zm13 30v7m-6 0h12" fill="white" fillOpacity=".45" />
          <path d="M91 139h118m-106 7h94" strokeWidth="2" />
        </g>
      ) : stamp.code === "SA" ? (
        <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
          <path d="M48 138V91h47V79h110v12h47v47z" fill={ink} fillOpacity=".08" />
          <path d="M40 139h220m-183-48h166M75 101h150M83 106v32m22-32v32m22-32v32m22-32v32m22-32v32m22-32v32m22-32v32" />
          <path d="m96 80 54-27 54 27zM107 80h86M116 80v8m68-8v8M128 59h44" />
          <path d="M138 138v-18a12 12 0 0 1 24 0v18" />
          <path d="M55 94h29m132 0h29" strokeWidth="2" />
        </g>
      ) : (
        <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
          <path d="M48 112c28-18 63-29 102-34 39 5 74 16 102 34v26H48z" fill={ink} fillOpacity=".08" />
          <path d="M48 112c28-18 63-29 102-34 39 5 74 16 102 34M54 113h192v26H54zM45 139h210m-190-7h170" />
          <path d="M74 116v20m18-20v20m18-20v20m18-20v20m18-20v20m18-20v20m18-20v20m18-20v20m18-20v20" strokeWidth="2" />
          <path d="M150 78V19m0 7h40l-7 12h-33z" />
          <path d="m158 31 1 1m8 0 1 1m-7 5 1 1" strokeWidth="2" />
          <path d="M137 139v-13a13 13 0 0 1 26 0v13m-31 0h36" />
        </g>
      )}
      <circle cx="25" cy="25" r="3" fill={ink} fillOpacity=".55" />
      <circle cx="275" cy="25" r="3" fill={ink} fillOpacity=".55" />
    </svg>
  );
}

function StampFace({ stamp, enlarged = false }: { stamp: StateStamp; enlarged?: boolean }) {
  return (
    <div className={`${styles.stampPaper} ${enlarged ? styles.stampPaperLarge : ""}`} style={{ "--stamp-colour": stamp.colour } as CSSProperties}>
      <div className={styles.stampInner}>
        <div className={styles.stampTopline}>
          <span>POSTCARD FROM</span>
          <span>AUSTRALIA</span>
        </div>
        <LandmarkArt stamp={stamp} />
        <div className={styles.stampCaption}>
          <strong>{stamp.code}</strong>
          <span>{stamp.landmark}</span>
        </div>
      </div>
    </div>
  );
}

export default function StateCommunities({ intro }: { intro: PublicCarePage["statesIntro"] }) {
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selectedStamp = stateStamps.find((stamp) => stamp.code === selectedCode) ?? null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedStamp && !dialog.open) dialog.showModal();
    if (!selectedStamp && dialog.open) dialog.close();
  }, [selectedStamp]);

  return (
    <section aria-labelledby="state-communities-heading" className="bg-blue-50">
      <div className="container py-14">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow text-blue-400">{intro.eyebrow}</span>
          <h2 id="state-communities-heading" className="mt-4 text-blue-600">{intro.heading}</h2>
          <p className="mt-5 text-gray-700">{intro.intro}</p>
        </div>

        <div className={styles.board}>
          <div className={styles.boardHeader}>
            <h3 className={styles.boardTitle}>Choose a postcard to connect</h3>
          </div>

          <ul className={styles.stampGrid} role="list">
            {stateStamps.map((stamp) => (
              <li key={stamp.code} className={styles.stampItem} style={{ "--stamp-rotation": stamp.rotation } as CSSProperties}>
                <button
                  className={styles.stampButton}
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`Open ${stamp.name} stamp, featuring ${stamp.landmark}`}
                  onClick={() => setSelectedCode(stamp.code)}
                >
                  <StampFace stamp={stamp} />
                  <span className={styles.stampMeta}>{stamp.name} <span>·</span> {stamp.city}</span>
                  <span className={styles.openHint}>Open postcard <ArrowUpRight size={14} aria-hidden="true" /></span>
                </button>
              </li>
            ))}
          </ul>

        </div>

        <dialog
          ref={dialogRef}
          className={styles.detailDialog}
          aria-labelledby="state-stamp-title"
          onClose={() => setSelectedCode(null)}
          onClick={(event) => {
            if (event.target === dialogRef.current) dialogRef.current?.close();
          }}
        >
          {selectedStamp ? (
            <div className={styles.detailCard} style={{ "--stamp-colour": selectedStamp.colour } as CSSProperties}>
              <button className={styles.closeButton} type="button" aria-label="Close postcard" onClick={() => dialogRef.current?.close()}>
                <X size={20} aria-hidden="true" />
              </button>
              <span className={styles.detailEyebrow}>YOUR STATE COUNTERPART</span>
              <StampFace stamp={selectedStamp} enlarged />
              <h3 id="state-stamp-title" className={styles.detailTitle}>{selectedStamp.name}</h3>
              <p className={styles.detailLandmark}>{selectedStamp.landmark} <span>·</span> {selectedStamp.city}</p>
              <div className={styles.communityLinks}>
                <a href={selectedStamp.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`${selectedStamp.name} on Instagram`}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  Instagram
                </a>
                {selectedStamp.whatsappUrl ? (
                  <a href={selectedStamp.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={`Join ${selectedStamp.name} on WhatsApp`}>
                    <WhatsAppIcon /> WhatsApp
                  </a>
                ) : (
                  <div className={styles.linkPlaceholder} aria-disabled="true">
                    <WhatsAppIcon /> WhatsApp <span>Coming soon</span>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </dialog>
      </div>
    </section>
  );
}
