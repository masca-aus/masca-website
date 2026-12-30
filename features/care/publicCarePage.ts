import {
  defaultCareHelplines,
  defaultCarePageCopy as copy,
} from "./carePageCopy";
import type { Entry } from "./library";
export type PublicHelpline = {
  id: string;
  name: string;
  category: string;
  description: string;
  phone: string;
  urgent: boolean;
};

export function carePage(rows: Entry[]) {
  const sections = rows.filter((e) => e.kind === "Section");
  function section(
    id: string,
    defaults: { heading: string; intro: string; eyebrow: string },
  ) {
    const e = sections.find((r) => r.id === id);
    return e
      ? { ...defaults, heading: e.title, intro: e.description }
      : defaults;
  }
  const closing = sections.find((e) => e.id === "s4");
  const helplines: PublicHelpline[] = rows
    .filter((e) => e.kind === "Helpline")
    .map((e) => {
      const original = defaultCareHelplines.find((h) => h.id === e.id);
      return {
        id: e.id,
        name: e.title,
        description: e.description,
        phone: e.phone!,
        urgent: e.id === "emergency",
        category: original?.category || "",
      };
    });
  const offlineCurrent =
    helplines.length === defaultCareHelplines.length &&
    helplines.every((h) =>
      defaultCareHelplines.some(
        (d) => d.id === h.id && d.name === h.name && d.phone === h.phone,
      ),
    );
  return {
    hero: { ...copy.hero, ...section("s0", copy.hero) },
    helplinesIntro: section("s1", copy.helplinesIntro),
    pathwaysIntro: section("s2", copy.pathwaysIntro),
    statesIntro: section("s3", copy.statesIntro),
    closing: closing
      ? { heading: closing.title, text: closing.description }
      : copy.closing,
    helplines,
    offlineCard: offlineCurrent ? copy.offlineCard : null,
  };
}
export type PublicCarePage = ReturnType<typeof carePage>;

/** The digits a phone link dials: keeps a leading + and drops spacing. */
export function dialable(phone: string): string {
  return phone.replace(/(?!^\+)[^\d]/g, "");
}

/** A minimal vCard 3.0 so visitors can keep a helpline in their phone. */
export function helplineVCard(helpline: PublicHelpline): string {
  const escape = (value: string) =>
    value
      .replace(/\\/g, "\\\\")
      .replace(/[,;]/g, (match) => `\\${match}`)
      .replace(/\r?\n/g, "\\n");
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escape(helpline.name)}`,
    `ORG:${escape(helpline.name)}`,
    `TEL;TYPE=VOICE:${dialable(helpline.phone)}`,
    helpline.description ? `NOTE:${escape(helpline.description)}` : null,
    "END:VCARD",
    "",
  ]
    .filter((line) => line !== null)
    .join("\r\n");
}
