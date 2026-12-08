"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/shared/lib/utils";

import { useActiveCategory } from "../hooks/useActiveCategory";
import type { Category } from "../types/menu.types";

type CategoryNavProps = {
  categories: Pick<Category, "id" | "slug" | "name">[];
};

/** Matches the row's horizontal padding (px-4). */
const ROW_PADDING = 16;

/**
 * Category links that jump to each section: a sticky chip row on small screens,
 * a sticky column from `lg`. Plain anchors work without JS; the active item is a
 * progressive enhancement driven by scroll position.
 */
export function CategoryNav({ categories }: CategoryNavProps) {
  const active = useActiveCategory(categories.map((c) => c.slug));
  const listRef = useRef<HTMLUListElement>(null);

  // Scrolls only the row; scrollIntoView would also move the page.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector('[aria-current="true"]');
    if (!list || !current) return;

    const row = list.getBoundingClientRect();
    const chip = current.getBoundingClientRect();
    const pastRight = chip.right + ROW_PADDING - row.right;
    const pastLeft = chip.left - ROW_PADDING - row.left;
    if (pastRight > 0) list.scrollLeft += pastRight;
    else if (pastLeft < 0) list.scrollLeft += pastLeft;
  }, [active]);

  return (
    <nav
      aria-label="Categorías del menú"
      className="sticky top-16 z-30 -mx-4 border-b border-border bg-background/95 py-1 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:top-24 lg:mx-0 lg:self-start lg:border-b-0 lg:bg-transparent lg:py-0 lg:backdrop-blur-none lg:supports-[backdrop-filter]:bg-transparent"
    >
      <div className="relative">
        <ul
          ref={listRef}
          className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 motion-safe:scroll-smooth lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:py-0"
        >
          {categories.map((category) => {
            const isActive = active === category.slug;
            return (
              <li key={category.id} className="shrink-0">
                <a
                  href={`#${category.slug}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none lg:flex lg:w-full",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card hover:bg-secondary lg:border-transparent lg:bg-transparent",
                  )}
                >
                  {category.name}
                </a>
              </li>
            );
          })}
        </ul>
        {/* Edge fade hints that the row scrolls. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-background to-transparent lg:hidden"
        />
      </div>
    </nav>
  );
}
