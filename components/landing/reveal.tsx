"use client";

import { useEffect } from "react";

/**
 * One IntersectionObserver for the whole page. Every element with
 * `data-reveal` gets `data-in` the first time it scrolls into view,
 * and CSS in globals.css handles the rest. Runs once per element.
 */
export function RevealObserver() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-in", ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

/** Adds `js` to <html> before first paint so hidden reveal states never flash for no-JS users. */
export const JS_FLAG_SCRIPT = "document.documentElement.classList.add('js')";
