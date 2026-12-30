"use client";
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./care.module.css";

// Only animate new arrivals. A deep link, restored scroll position or slow
// hydration should never hide a postcard someone is already reading.
export default function StampGrid({ children }: { children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      !grid.current ||
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.removeAttribute("data-pending");
          entry.target.setAttribute("data-arrived", "");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08 },
    );
    const stamps = grid.current.children;
    for (const stamp of stamps) {
      if (stamp.getBoundingClientRect().top >= window.innerHeight) {
        stamp.setAttribute("data-pending", "");
        observer.observe(stamp);
      }
    }
    return () => {
      observer.disconnect();
      for (const stamp of stamps) stamp.removeAttribute("data-pending");
    };
  }, []);
  return (
    <div ref={grid} className={styles.stamps}>
      {children}
    </div>
  );
}
