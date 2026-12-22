"use client";

import { startTransition, useLayoutEffect, useRef, useState, type ChangeEvent } from "react";

// Let the browser paint each keystroke while React updates the directory at lower priority.
export function useDirectorySearch(resetPage: () => void) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  function onChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.currentTarget.value;
    startTransition(() => {
      setQuery(value);
      resetPage();
    });
  }
  function clearSearch() {
    if (input.current) input.current.value = "";
    setQuery("");
    resetPage();
  }
  return { term: query.trim().toLowerCase(), clearSearch, searchProps: { ref: input, defaultValue: query, onChange } };
}

// Compare row identity and order without measuring layout or remounting open companies.
export function useResultMotion<T extends HTMLElement>(rows: readonly { id: string }[]) {
  const container = useRef<T>(null);
  const previous = useRef<Map<string, number> | null>(null);
  useLayoutEffect(() => {
    const before = previous.current;
    previous.current = new Map(rows.map(({ id }, index) => [id, index]));
    if (!before || !container.current || !window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches) return;
    const elements = container.current.querySelectorAll<HTMLElement>("[data-result-row]");
    rows.forEach(({ id }, index) => {
      const oldIndex = before.get(id);
      const row = elements[index];
      if (oldIndex === index || !row?.animate) return;
      row.getAnimations().filter((a) => a.id === "tracker-result").forEach((a) => a.cancel());
      const entering = oldIndex === undefined;
      const offset = entering || oldIndex > index ? 6 : -6;
      row.animate([
        { opacity: entering ? 0.45 : 0.86, transform: `translateY(${offset}px)` },
        { opacity: 1, transform: "none" },
      ], {
        id: "tracker-result", duration: entering ? 180 : 145,
        easing: "cubic-bezier(.22,.75,.24,1)", fill: "backwards",
        delay: entering ? Math.min(index, 5) * 9 : 0,
      });
    });
  }, [rows]);
  return container;
}
