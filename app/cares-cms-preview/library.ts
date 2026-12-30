"use client";
import { useState, useEffect } from "react";
import { studentGuides } from "./studentGuides";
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
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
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
const key = "masca-cares-demo-v4";
export function useLibrary() {
  const [rows, set] = useState(seed),
    [ready, loaded] = useState(false);
  useEffect(() => {
    function read() {
      try {
        const current = localStorage.getItem(key);
        if (current) set(JSON.parse(current));
        else {
          const previous: Entry[] = JSON.parse(
            localStorage.getItem("masca-cares-demo-v3") || "[]",
          );
          const defaults = new Map(seed.map((row) => [row.id, row]));
          const saved = previous.map((row) => {
            const initial = defaults.get(row.id);
            defaults.delete(row.id);
            return !initial || row.updated || row.draft || row.revision
              ? row
              : {
                  ...row,
                  title: initial.title,
                  description: initial.description,
                };
          });
          set([...saved, ...defaults.values()]);
        }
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
