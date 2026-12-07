import type { Category, Menu, Product } from "../types/menu.types";

/**
 * Groups products under their category and sorts categories by `sortOrder`.
 * Pure on purpose: getMenu() wraps it with Next.js caching, which cannot run in unit tests.
 * Products keep their source order inside each category; empty categories are kept.
 */
export function buildMenu(categories: Category[], products: Product[]): Menu {
  return {
    categories: [...categories]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((category) => ({
        ...category,
        products: products.filter(
          (product) => product.categoryId === category.id,
        ),
      })),
  };
}
