import type { Product } from "../types/menu.types";

/**
 * Lowest price a customer can pay for a product: base price plus the cheapest
 * available option of every required single-choice group (e.g. the smallest size).
 */
export function getStartingPrice(product: Product): number {
  return product.optionGroups
    .filter((group) => group.selection === "single" && group.required)
    .reduce((total, group) => {
      const deltas = group.options
        .filter((option) => option.isAvailable)
        .map((option) => option.priceDelta);
      return total + (deltas.length > 0 ? Math.min(...deltas) : 0);
    }, product.basePrice);
}
