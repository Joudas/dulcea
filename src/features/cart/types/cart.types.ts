import type { ConfiguredItem } from "@/features/menu";

/** Only ids and quantities: names and prices are always derived from the menu. */
export type CartLine = ConfiguredItem & { lineId: string };

export type CartState = {
  lines: CartLine[];
  /** Merges with an identical line. */
  addItem: (item: ConfiguredItem) => void;
  /** 0 removes the line. */
  setQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  clear: () => void;
};
