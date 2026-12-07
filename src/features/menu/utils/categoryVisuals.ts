import {
  Beer,
  Cherry,
  Cookie,
  CupSoda,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export type CategoryVisual = {
  icon: LucideIcon;
  /** Tailwind classes for the placeholder tile background and icon color. */
  tileClassName: string;
};

const visuals: Record<string, CategoryVisual> = {
  obleas: {
    icon: Cookie,
    tileClassName: "bg-accent/30 text-accent-foreground",
  },
  "fresas-con-crema": {
    icon: Cherry,
    tileClassName: "bg-destructive/10 text-destructive",
  },
  micheladas: { icon: Beer, tileClassName: "bg-primary/10 text-primary" },
  bebidas: {
    icon: CupSoda,
    tileClassName: "bg-secondary text-secondary-foreground",
  },
};

const fallback: CategoryVisual = {
  icon: Utensils,
  tileClassName: "bg-muted text-muted-foreground",
};

/** Placeholder image style for a category until real product photos exist. */
export function getCategoryVisual(categorySlug: string): CategoryVisual {
  return visuals[categorySlug] ?? fallback;
}
