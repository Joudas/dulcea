"use client";

import { useMemo } from "react";

import {
  calculateUnitPrice,
  useMenu,
  validateSelections,
  type Menu,
} from "@/features/menu";

import { useCartStore } from "../store/cartStore";
import type { CartLine } from "../types/cart.types";

export type CartSummaryLine = {
  lineId: string;
  name: string;
  /** Names of the chosen options. */
  options: string[];
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type InvalidCartLine = {
  lineId: string;
  name: string;
  quantity: number;
};

function summarize(menu: Menu, cartLines: CartLine[]) {
  const products = new Map(
    menu.categories
      .flatMap((category) => category.products)
      .map((product) => [product.id, product]),
  );
  const lines: CartSummaryLine[] = [];
  const invalidLines: InvalidCartLine[] = [];

  for (const { lineId, productId, selections, quantity } of cartLines) {
    const product = products.get(productId);

    if (
      !product?.isAvailable ||
      validateSelections(product, selections).length > 0
    ) {
      invalidLines.push({
        lineId,
        name: product?.name ?? "Producto no disponible",
        quantity,
      });
      continue;
    }

    const unitPrice = calculateUnitPrice(product, selections);
    lines.push({
      lineId,
      name: product.name,
      options: product.optionGroups.flatMap((group) => {
        const chosen = selections.find((s) => s.groupId === group.id);
        return group.options
          .filter((option) => chosen?.optionIds.includes(option.id))
          .map((option) => option.name);
      }),
      quantity,
      unitPrice,
      lineTotal: unitPrice * quantity,
    });
  }

  return {
    lines,
    invalidLines,
    subtotal: lines.reduce((sum, line) => sum + line.lineTotal, 0),
    itemCount: cartLines.reduce((sum, line) => sum + line.quantity, 0),
  };
}

/** Display data derived from the stored ids and the current menu. */
export function useCartSummary() {
  const menu = useMenu();
  const cartLines = useCartStore((state) => state.lines);

  return useMemo(() => summarize(menu, cartLines), [menu, cartLines]);
}
