// Domain types shaped like the future database tables (Phase 2).
// Money is always an integer amount of Colombian pesos (COP), never a float.

export type Category = {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
};

export type Option = {
  id: string;
  name: string;
  priceDelta: number;
  isAvailable: boolean;
};

export type OptionGroup = {
  id: string;
  /** e.g. "Tamaño", "Toppings". */
  name: string;
  selection: "single" | "multiple";
  required: boolean;
  /** null = no limit (only meaningful for "multiple"). */
  maxSelections: number | null;
  options: Option[];
};

export type Product = {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  description: string;
  /** Integer COP. */
  basePrice: number;
  /** false = shown as "Agotado". */
  isAvailable: boolean;
  /** Drives the age check at checkout. */
  containsAlcohol: boolean;
  imageUrl: string | null;
  optionGroups: OptionGroup[];
};

export type MenuCategory = Category & { products: Product[] };

export type Menu = { categories: MenuCategory[] };

/** Options chosen for one option group. */
export type Selection = { groupId: string; optionIds: string[] };

/** A product configured by the customer. It never carries a price: prices are recomputed from the menu. */
export type ConfiguredItem = {
  productId: string;
  selections: Selection[];
  quantity: number;
};

export type SelectionError =
  | { code: "missing-required"; groupId: string }
  | { code: "too-many"; groupId: string }
  | { code: "unavailable-option"; groupId: string; optionId: string }
  | { code: "unknown-option"; groupId: string; optionId: string }
  | { code: "unknown-group"; groupId: string };
