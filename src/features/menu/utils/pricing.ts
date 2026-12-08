import type {
  OptionGroup,
  Product,
  Selection,
  SelectionError,
} from "../types/menu.types";

const findSelection = (selections: Selection[], group: OptionGroup) =>
  selections.find((selection) => selection.groupId === group.id);

/** Returns every rule the selections break; an empty list means they are valid. */
export function validateSelections(
  product: Product,
  selections: Selection[],
): SelectionError[] {
  const errors: SelectionError[] = [];

  for (const selection of selections) {
    if (!product.optionGroups.some((group) => group.id === selection.groupId)) {
      errors.push({ code: "unknown-group", groupId: selection.groupId });
    }
  }

  for (const group of product.optionGroups) {
    const optionIds = findSelection(selections, group)?.optionIds ?? [];

    if (group.required && optionIds.length === 0) {
      errors.push({ code: "missing-required", groupId: group.id });
    }

    const limit = group.selection === "single" ? 1 : group.maxSelections;
    if (limit !== null && optionIds.length > limit) {
      errors.push({ code: "too-many", groupId: group.id });
    }

    for (const optionId of optionIds) {
      const option = group.options.find(
        (candidate) => candidate.id === optionId,
      );
      if (!option) {
        errors.push({ code: "unknown-option", groupId: group.id, optionId });
      } else if (!option.isAvailable) {
        errors.push({
          code: "unavailable-option",
          groupId: group.id,
          optionId,
        });
      }
    }
  }

  return errors;
}

/** `basePrice + sum(priceDelta)` of the chosen options, in integer COP. Throws on invalid selections. */
export function calculateUnitPrice(
  product: Product,
  selections: Selection[],
): number {
  const errors = validateSelections(product, selections);
  if (errors.length > 0) {
    throw new Error(
      `Invalid selections for product "${product.id}": ${errors
        .map((error) => `${error.code}(${error.groupId})`)
        .join(", ")}`,
    );
  }

  return product.optionGroups.reduce((total, group) => {
    const optionIds = findSelection(selections, group)?.optionIds ?? [];
    return (
      total +
      group.options
        .filter((option) => optionIds.includes(option.id))
        .reduce((sum, option) => sum + option.priceDelta, 0)
    );
  }, product.basePrice);
}

/** Pre-selects the first available option of every required single-choice group. */
export function getDefaultSelections(product: Product): Selection[] {
  return product.optionGroups.map((group) => {
    const first = group.options.find((option) => option.isAvailable);
    return {
      groupId: group.id,
      optionIds:
        group.selection === "single" && group.required && first
          ? [first.id]
          : [],
    };
  });
}
