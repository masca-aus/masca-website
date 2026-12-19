"use client";
import { useState, useEffect } from "react";
import { defaultCarePathways } from "@/features/care/carePathwayDefaults";
import {
  defaultCareHelplines,
  defaultCarePageCopy as copy,
} from "@/features/care/carePageCopy";
import DOMPurify from "dompurify";

export type Entry = {
  kind: string;
  id: string;
  title: string;
  description: string;
  parent?: string;
  phone?: string;
  draft?: boolean;
  archived?: boolean;
  revision?: { title: string; description: string };
  updated?: string;
};
const examples = [
  [
    "Finding a student support service",
    "Start with your campus directory. Search for student wellbeing and check how to make an appointment.",
    "Write down one thing you would like help with. Ask whether you can speak online or in person.",
  ],
  [
    "Planning your trip home",
    "Check how you’ll get home before leaving for an evening event.",
    "Save your route offline and agree on a meeting point with friends.",
  ],
  [
    "Build a weekly budget",
    "Group your expenses by how often they occur. A weekly view helps you spot busy weeks.",
    "List regular costs, add one-off purchases and revisit your estimate after your first week.",
  ],
  [
    "Planning shifts around classes",
    "Start with a timetable that includes travel, labs and assessment dates.",
    "Mark the hours you can reliably offer and share your availability with your team.",
  ],
  [
    "Preparing for a support appointment",
    "Find your university’s student services contact and ask what to bring.",
    "Prepare your questions and ask for a written summary of the next steps.",
  ],
  [
    "Comparing places to live",
    "Try the journey from each address to your main campus at the time you usually travel.",
    "Compare travel time, shared spaces and what is included in the advertised price.",
  ],
  [
    "Finding your state community",
    "Visit the postcards on the Cares homepage. Pick the state or territory closest to you.",
    "Choose a community channel and ask when the next welcome event is happening.",
  ],
  [
    "Going to your first meetup",
    "If you are coming alone, message the organisers and ask who will be greeting new members.",
    "Try a simple introduction. Share what you study and ask about the next activity.",
  ],
  [
    "Preparing for your first tutorial",
    "Check your course site for readings and tutorial questions.",
    "Pick one idea you want to understand better and bring it to class.",
  ],
  [
    "Talking to a course adviser",
    "Write down the decision you need to make and what you have tried so far.",
    "Ask where you can check the current course rules and who can confirm the next step.",
  ],
  [
    "Finding a study group",
    "Ask your tutor about peer study groups or use your subject discussion board.",
    "Agree on a weekly time, location and a shared topic for the first meeting.",
  ],
];
let n = 0;
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
function guide(parent: string, title: string, body: string): Entry {
  return { kind: "Article", parent, title, id: slug(title), description: body };
}
const seed: Entry[] = defaultCarePathways.flatMap((c, i) => {
  const parent = String(i);
  const rows: Entry[] = [
    {
      kind: "Category",
      title: c.title,
      description: c.shortDescription,
      id: parent,
    },
  ];
  c.children?.forEach((t, j) => {
    const id = i + "-" + j;
    rows.push({
      kind: "Topic",
      parent,
      id,
      title: t.title,
      description: t.shortDescription,
    });
    if (t.subsections?.length)
      t.subsections.forEach((s) =>
        rows.push(guide(id, s.title, "<p>" + s.detail + "</p>")),
      );
    else {
      const [title, lead, detail] = examples[n++];
      rows.push(
        guide(
          id,
          title,
          "<p>" + lead + "</p><h2>Try this next</h2><p>" + detail + "</p>",
        ),
      );
    }
  });
  return rows;
});
seed.push(
  {
    kind: "Topic",
    id: "progress",
    parent: "3",
    title: "Academic progression",
    description: "Prepare for a conversation with your university.",
  },
  guide(
    "progress",
    "Understanding Show Good Cause",
    `<p>If you’ve received a letter about your academic progress, start with the instructions in that letter. Each university has its own process.</p><h2>Read the notice</h2><p>Keep the original email somewhere easy to find. Highlight the parts that tell you what your university is asking for.</p><ul><li>Which course or study period does the notice cover?</li><li>What is the response deadline, including the time zone?</li><li>Where should you send your response?</li></ul><h2>Plan your next conversation</h2><p>Contact your university’s student advocacy service. Bring your notice and ask which rules apply to your course. Write down anything you want clarified.</p><h2>Keep a copy</h2><p>Save any submission confirmation with the original notice so you can find both later.</p>`,
  ),
  guide(
    "progress",
    "Preparing for an adviser meeting",
    "<p>Bring the notice you received and a short timeline of what happened.</p><h2>Questions to ask</h2><ol><li>Which part of the notice should I respond to first?</li><li>What evidence is relevant?</li><li>How can I confirm receipt?</li></ol>",
  ),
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
);
const key = "masca-cares-demo-v3";
export function useLibrary() {
  const [rows, set] = useState(seed),
    [ready, loaded] = useState(false);
  useEffect(() => {
    function read() {
      try {
        set(JSON.parse(localStorage.getItem(key) || "null") || seed);
      } catch {}
      loaded(true);
    }
    read();
    window.addEventListener("storage", read);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("pageshow", read);
    };
  }, []);
  function save(next: Entry[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
      return true;
    } catch {
      alert(
        "Could not save in this browser. Check storage space or remove large images.",
      );
      return false;
    }
  }
  return { rows, ready, save, reset: () => save(seed) };
}
export function clean(html: string) {
  if (typeof window === "undefined") return "";
  const content = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p",
      "div",
      "b",
      "strong",
      "em",
      "i",
      "u",
      "br",
      "h2",
      "h3",
      "ul",
      "ol",
      "li",
      "a",
      "img",
      "blockquote",
    ],
    ALLOWED_ATTR: ["src", "alt", "href"],
    RETURN_DOM_FRAGMENT: true,
  });
  content.querySelectorAll("img").forEach((img) => {
    if (
      !/^data:image\/(png|jpeg|webp);base64,/i.test(
        img.getAttribute("src") || "",
      )
    )
      img.remove();
  });
  const box = document.createElement("div");
  box.append(content);
  return box.innerHTML;
}
export const visible = (rows: Entry[]) =>
  rows.filter(
    (e) =>
      !e.draft &&
      !e.archived &&
      (!e.parent ||
        rows.some(
          (p) =>
            p.id === e.parent &&
            !p.draft &&
            !p.archived &&
            (!p.parent ||
              rows.some((c) => c.id === p.parent && !c.draft && !c.archived)),
        )),
  );
export const path = (id: string) => "/care/guides/" + encodeURIComponent(id);
export const match = (e: Entry, q: string) =>
  (e.title + " " + e.description.replace(/<[^>]*>/g, " "))
    .toLowerCase()
    .includes(q.trim().toLowerCase());
