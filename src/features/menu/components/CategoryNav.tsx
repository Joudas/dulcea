import type { Category } from "../types/menu.types";

type CategoryNavProps = {
  categories: Pick<Category, "id" | "slug" | "name">[];
};

/** Sticky chips that jump to each category section. Plain anchors: works without JS. */
export function CategoryNav({ categories }: CategoryNavProps) {
  return (
    <nav
      aria-label="Categorías del menú"
      className="sticky top-16 z-30 -mx-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80"
    >
      <ul className="flex [scrollbar-width:none] gap-2 overflow-x-auto">
        {categories.map((category) => (
          <li key={category.id} className="shrink-0">
            <a
              href={`#${category.slug}`}
              className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm font-medium whitespace-nowrap transition-colors hover:bg-secondary focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {category.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
