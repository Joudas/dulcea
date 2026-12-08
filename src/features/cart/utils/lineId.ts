import type { ConfiguredItem } from "@/features/menu";

/** Stable key: the same product and options give the same id in any order. */
export function createLineId({
  productId,
  selections,
}: Pick<ConfiguredItem, "productId" | "selections">): string {
  const normalized = selections
    .filter((selection) => selection.optionIds.length > 0)
    .map((selection) => [selection.groupId, [...selection.optionIds].sort()])
    .sort(([a], [b]) => String(a).localeCompare(String(b)));

  return JSON.stringify([productId, normalized]);
}
