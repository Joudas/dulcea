"use client";

import { useEffect, useState } from "react";

/**
 * Returns the slug of the category section currently in view, or null before
 * JS runs (or when nothing is observed). Progressive enhancement only.
 */
export function useActiveCategory(slugs: string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = slugs.join("|");

  useEffect(() => {
    const ids = key ? key.split("|") : [];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const visible = new Set<string>();
    const update = () => {
      // A short last section never reaches the band: the page bottom selects it.
      const atBottom =
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2;
      // Otherwise the first category (in page order) inside the band wins.
      const next = atBottom ? ids.at(-1) : ids.find((id) => visible.has(id));
      if (next) setActive(next);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        update();
      },
      // Band just under the sticky header + nav.
      { rootMargin: "-140px 0px -60% 0px" },
    );
    elements.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [key]);

  return active;
}
