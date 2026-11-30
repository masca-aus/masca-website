import { revalidatePath } from "next/cache.js";
import type { Access, Field, GlobalConfig } from "payload";
import {
  mayEditArea,
  mayView,
  type ApprovedAccount,
} from "../features/access/workspacePolicy.ts";
import { defaultCarePageCopy as copy } from "../features/care/carePageCopy.ts";

// The Cares page content belongs to the same permission area as the Cares
// pathways, so whoever can edit the categories can also edit the helplines.
const workspaceMode = () => process.env.WORKSPACE_AUTH_ENABLED === "true";
const canEdit: Access = ({ req }) =>
  workspaceMode()
    ? mayEditArea(req.user as ApprovedAccount | null, "care-pathways")
    : Boolean(req.user);

// Every wording field is optional: left blank, the page shows the standard
// wording, which the field displays as its placeholder.
const words = (
  name: string,
  label: string,
  placeholder: string,
  { long = false, maxLength = long ? 300 : 90, width }: { long?: boolean; maxLength?: number; width?: string } = {},
): Field => {
  const admin = { placeholder, ...(width ? { width } : {}) };
  return long ? { name, label, type: "textarea", maxLength, admin } : { name, label, type: "text", maxLength, admin };
};

/** The small label, heading and introduction at the top of a section. */
const sectionHeading = (name: string, defaults: { eyebrow: string; heading: string; intro: string }): Field => ({
  name,
  label: "Section heading",
  type: "group",
  fields: [
    {
      type: "row",
      fields: [
        words("eyebrow", "Small label", defaults.eyebrow, { maxLength: 60, width: "40%" }),
        words("heading", "Heading", defaults.heading, { width: "60%" }),
      ],
    },
    words("intro", "Introduction", defaults.intro, { long: true }),
  ],
});

export const CARE_STATE_CODES = ["VIC", "NSW", "QLD", "WA", "SA", "ACT", "TAS", "NT"] as const;

const httpsOrPath = (value: unknown) =>
  value == null || value === "" ||
  (typeof value === "string" && (/^https:\/\//i.test(value.trim()) || /^\/(?!\/)/.test(value.trim())))
    ? true
    : "Use a page path such as /contact or a secure https:// link.";

const linkOn = (hosts: RegExp, example: string) => (value: unknown) => {
  if (value == null || value === "") return true;
  if (typeof value !== "string") return `Use a full link, e.g. ${example}`;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && hosts.test(url.hostname) ? true : `Use a full link, e.g. ${example}`;
  } catch {
    return `Use a full link, e.g. ${example}`;
  }
};

export const CarePage: GlobalConfig = {
  slug: "care-page",
  label: "Cares page",
  admin: {
    description:
      "Everything on the public Cares page apart from the categories and topics, which are managed under Cares. Any wording left blank shows the standard text.",
    hidden: ({ user }) => workspaceMode() && !mayView(user as unknown as ApprovedAccount | null, "care-pathways"),
    components: {
      elements: {
        beforeDocumentControls: ["/components/admin/DocumentBackLink#DocumentBackLink"],
      },
    },
  },
  access: {
    read: () => true,
    update: canEdit,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Introduction",
          description: "The top of the Cares page, before the helplines.",
          fields: [
            {
              name: "hero",
              label: false,
              type: "group",
              fields: [
                {
                  type: "row",
                  fields: [
                    words("eyebrow", "Small label", copy.hero.eyebrow, { maxLength: 80, width: "40%" }),
                    words("heading", "Heading", copy.hero.heading, { width: "40%" }),
                    words("headingHighlight", "Highlighted ending", copy.hero.headingHighlight, {
                      maxLength: 30,
                      width: "20%",
                    }),
                  ],
                },
                words("intro", "Introduction", copy.hero.intro, { long: true, maxLength: 400 }),
                {
                  type: "row",
                  fields: [
                    words("primaryButtonLabel", "Main button", copy.hero.primaryButtonLabel, {
                      maxLength: 40,
                      width: "33%",
                    }),
                    words("secondaryButtonLabel", "Second button", copy.hero.secondaryButtonLabel, {
                      maxLength: 40,
                      width: "33%",
                    }),
                    {
                      ...words("secondaryButtonUrl", "Second button link", copy.hero.secondaryButtonUrl, {
                        maxLength: 300,
                        width: "34%",
                      }),
                      validate: httpsOrPath,
                    } as Field,
                  ],
                },
              ],
            },
            {
              ...words("metaDescription", "Search description", copy.metaDescription, { long: true, maxLength: 160 }),
              admin: {
                placeholder: copy.metaDescription,
                description: "The summary search engines and link previews show for the Cares page.",
              },
            } as Field,
          ],
        },
        {
          label: "Helplines",
          description:
            "The “Help is one call away” cards. Visitors can call each number or save it to their phone’s contacts. Leave the list empty to show the standard Lifeline, Emergency and EMA contacts.",
          fields: [
            sectionHeading("helplinesIntro", copy.helplinesIntro),
            {
              name: "helplines",
              label: "Helplines",
              type: "array",
              interfaceName: "CarePageHelpline",
              maxRows: 6,
              labels: { singular: "Helpline", plural: "Helplines" },
              admin: { initCollapsed: true },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "name",
                      type: "text",
                      required: true,
                      maxLength: 60,
                      admin: { width: "60%", placeholder: "Lifeline Australia" },
                    },
                    {
                      name: "category",
                      label: "Small label",
                      type: "text",
                      required: true,
                      maxLength: 40,
                      admin: { width: "40%", placeholder: "Crisis support" },
                    },
                  ],
                },
                {
                  name: "description",
                  type: "textarea",
                  maxLength: 160,
                  admin: { placeholder: "Confidential crisis support, available 24/7." },
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "phone",
                      label: "Phone number",
                      type: "text",
                      required: true,
                      maxLength: 24,
                      validate: (value: unknown) =>
                        typeof value === "string" && /^\+?[\d\s()-]{3,24}$/.test(value.trim()) && /\d{3}/.test(value.replace(/\D/g, ""))
                          ? true
                          : "Use digits, spaces and an optional leading +, e.g. 13 11 14 or +61 2 9327 7565.",
                      admin: { width: "60%", description: "Shown exactly as typed. Visitors tap it to call." },
                    },
                    {
                      name: "urgent",
                      label: "Emergency number",
                      type: "checkbox",
                      defaultValue: false,
                      admin: { width: "40%", description: "Shows the number in red." },
                    },
                  ],
                },
              ],
            },
            {
              name: "offlineCard",
              label: "Offline card",
              type: "group",
              admin: { description: "The blue banner under the helplines." },
              fields: [
                {
                  type: "row",
                  fields: [
                    words("heading", "Heading", copy.offlineCard.heading, { width: "50%" }),
                    words("buttonLabel", "Button", copy.offlineCard.buttonLabel, { maxLength: 40, width: "50%" }),
                  ],
                },
                words("text", "Text", copy.offlineCard.text, { long: true }),
                {
                  name: "url",
                  label: "Emergency numbers PDF",
                  type: "text",
                  maxLength: 300,
                  validate: httpsOrPath,
                  admin: {
                    placeholder: copy.offlineCard.url,
                    description: "Where the button leads. Upload the PDF to Media and paste its link, or use a page path.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Categories",
          description:
            "The “What brings you here today?” section. The categories and their topics themselves are managed under Cares.",
          fields: [
            sectionHeading("pathwaysIntro", copy.pathwaysIntro),
            words("topicPageEyebrow", "Small label on topic pages", copy.topicPageEyebrow, { maxLength: 80 }),
          ],
        },
        {
          label: "State communities",
          description:
            "The state cards in “Find your state. Find your people.” A state gets a card once it has an Instagram or WhatsApp link; until then it is listed as coming soon. Leave the list empty to show every state as coming soon, except the VIC and NSW Instagram accounts.",
          fields: [
            sectionHeading("statesIntro", copy.statesIntro),
            {
              type: "row",
              fields: [
                {
                  name: "instagramDescription",
                  label: "Instagram blurb",
                  type: "textarea",
                  maxLength: 200,
                  admin: { width: "50%", placeholder: copy.communities.instagram },
                },
                {
                  name: "whatsappDescription",
                  label: "WhatsApp blurb",
                  type: "textarea",
                  maxLength: 200,
                  admin: { width: "50%", placeholder: copy.communities.whatsapp },
                },
              ],
            },
            {
              name: "states",
              label: "States",
              type: "array",
              interfaceName: "CarePageState",
              maxRows: CARE_STATE_CODES.length,
              labels: { singular: "State", plural: "States" },
              admin: { description: "States appear on the page in this order." },
              validate: (value: unknown) => {
                const codes = Array.isArray(value) ? value.map((row) => (row as { state?: string }).state).filter(Boolean) : [];
                return new Set(codes).size === codes.length ? true : "Each state can only be listed once.";
              },
              fields: [
                {
                  type: "row",
                  fields: [
                    {
                      name: "state",
                      type: "select",
                      required: true,
                      options: CARE_STATE_CODES.map((code) => ({ label: code, value: code })),
                      admin: { width: "20%" },
                    },
                    {
                      name: "instagramUrl",
                      label: "Instagram link",
                      type: "text",
                      validate: linkOn(/(^|\.)instagram\.com$/i, "https://www.instagram.com/mascavic/"),
                      admin: { width: "40%", placeholder: "https://www.instagram.com/…" },
                    },
                    {
                      name: "whatsappUrl",
                      label: "WhatsApp group link",
                      type: "text",
                      validate: linkOn(/(^|\.)(whatsapp\.com|wa\.me)$/i, "https://chat.whatsapp.com/…"),
                      admin: { width: "40%", placeholder: "https://chat.whatsapp.com/…" },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Closing",
          description: "The “Begin with one conversation” banner at the bottom of the page.",
          fields: [
            {
              name: "closing",
              label: false,
              type: "group",
              fields: [
                {
                  type: "row",
                  fields: [
                    words("eyebrow", "Small label", copy.closing.eyebrow, { maxLength: 60, width: "40%" }),
                    words("heading", "Heading", copy.closing.heading, { width: "60%" }),
                  ],
                },
                words("text", "Text", copy.closing.text, { long: true }),
                {
                  type: "row",
                  fields: [
                    words("buttonLabel", "Button", copy.closing.buttonLabel, { maxLength: 40, width: "50%" }),
                    {
                      ...words("buttonUrl", "Button link", copy.closing.buttonUrl, { maxLength: 300, width: "50%" }),
                      validate: httpsOrPath,
                    } as Field,
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [({ doc }) => {
      // Topic pages show the shared small label, so they refresh too.
      try {
        revalidatePath("/care");
        revalidatePath("/care/[category]/[topic]", "page");
      } catch {
        // Payload scripts and migrations run outside a Next.js request.
      }
      return doc;
    }],
  },
};
