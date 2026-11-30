import config from "@payload-config";
import { getPayload } from "payload";
import { cache } from "react";
import type { CarePage } from "@/payload-types";
import { defaultCareHelplines, defaultCarePageCopy, defaultCareStates, type CarePageCopy } from "./carePageCopy";

export type PublicHelpline = {
  id: string;
  name: string;
  category: string;
  description: string;
  phone: string;
  urgent: boolean;
};

export type PublicStateCommunity = {
  code: string;
  instagramUrl: string | null;
  whatsappUrl: string | null;
};

export type PublicCarePage = CarePageCopy & {
  helplines: PublicHelpline[];
  states: PublicStateCommunity[];
};

// What the page showed before it was editable. Each part is used until an
// editor fills in the matching part of the Cares page global.
export const defaultCarePage: PublicCarePage = {
  ...defaultCarePageCopy,
  helplines: defaultCareHelplines,
  states: defaultCareStates,
};

const text = (value: string | null | undefined) => value?.trim() || "";

/** Each wording field the editor filled in, over the standard wording. */
function withDefaults<T extends Record<string, string>>(defaults: T, saved: Partial<Record<keyof T, string | null>> | null | undefined): T {
  const merged = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const value = text(saved?.[key]);
    if (value) merged[key] = value as T[keyof T];
  }
  return merged;
}

export function toPublicCarePage(doc: Partial<CarePage> | null | undefined): PublicCarePage {
  const helplines = (doc?.helplines ?? [])
    .filter((row) => text(row.name) && text(row.phone))
    .map((row, index) => ({
      id: row.id || `helpline-${index}`,
      name: text(row.name),
      category: text(row.category),
      description: text(row.description),
      phone: text(row.phone),
      urgent: Boolean(row.urgent),
    }));
  const states = (doc?.states ?? [])
    .filter((row) => row.state)
    .map((row) => ({
      code: row.state,
      instagramUrl: text(row.instagramUrl) || null,
      whatsappUrl: text(row.whatsappUrl) || null,
    }));

  return {
    metaDescription: text(doc?.metaDescription) || defaultCarePageCopy.metaDescription,
    hero: withDefaults(defaultCarePageCopy.hero, doc?.hero),
    helplinesIntro: withDefaults(defaultCarePageCopy.helplinesIntro, doc?.helplinesIntro),
    offlineCard: withDefaults(defaultCarePageCopy.offlineCard, doc?.offlineCard),
    pathwaysIntro: withDefaults(defaultCarePageCopy.pathwaysIntro, doc?.pathwaysIntro),
    topicPageEyebrow: text(doc?.topicPageEyebrow) || defaultCarePageCopy.topicPageEyebrow,
    statesIntro: withDefaults(defaultCarePageCopy.statesIntro, doc?.statesIntro),
    communities: withDefaults(defaultCarePageCopy.communities, {
      instagram: doc?.instagramDescription,
      whatsapp: doc?.whatsappDescription,
    }),
    closing: withDefaults(defaultCarePageCopy.closing, doc?.closing),
    helplines: helplines.length ? helplines : defaultCarePage.helplines,
    states: states.length ? states : defaultCarePage.states,
  };
}

// Cached per request: the page reads it for its metadata and its content.
export const getPublicCarePage = cache(async (): Promise<PublicCarePage> => {
  try {
    const payload = await getPayload({ config });
    return toPublicCarePage(await payload.findGlobal({ slug: "care-page", depth: 0 }));
  } catch (error) {
    console.error("Could not load the Cares page content from the CMS.", error);
    return defaultCarePage;
  }
});

/** The digits a phone link dials: keeps a leading + and drops spacing. */
export function dialable(phone: string): string {
  return phone.replace(/(?!^\+)[^\d]/g, "");
}

/** A minimal vCard 3.0 so visitors can keep a helpline in their phone. */
export function helplineVCard(helpline: PublicHelpline): string {
  const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/[,;]/g, (match) => `\\${match}`).replace(/\r?\n/g, "\\n");
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escape(helpline.name)}`,
    `ORG:${escape(helpline.name)}`,
    `TEL;TYPE=VOICE:${dialable(helpline.phone)}`,
    helpline.description ? `NOTE:${escape(helpline.description)}` : null,
    "END:VCARD",
    "",
  ].filter((line) => line !== null).join("\r\n");
}
