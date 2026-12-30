import { initialCards } from "./postcards";
import type { Entry, Content } from "./library";
import { studentGuides } from "./studentGuides";
import {
  defaultCareHelplines,
  defaultCarePageCopy as copy,
} from "@/features/care/carePageCopy";
const seed: Entry[] = [
  ...studentGuides,
  ...defaultCareHelplines.map((h) => ({
    kind: "Helpline",
    id: h.id,
    title: h.name,
    phone: h.phone,
    description: h.description,
  })),
  ...[
    copy.hero,
    copy.helplinesIntro,
    copy.pathwaysIntro,
    copy.statesIntro,
    copy.closing,
  ].map((s, i) => ({
    kind: "Section",
    id: "s" + i,
    title: s.heading,
    description: "intro" in s ? s.intro : s.text,
  })),
];
export const initialContent: Content = { rows: seed, cards: initialCards };
