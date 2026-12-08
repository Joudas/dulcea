import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { MenuProvider, type Menu } from "@/features/menu";

import { useCartStore } from "../store/cartStore";
import { useCartSummary } from "./useCartSummary";

const product = {
  id: "p",
  categoryId: "c",
  slug: "p",
  name: "Fresas",
  description: "",
  basePrice: 8000,
  isAvailable: true,
  containsAlcohol: false,
  imageUrl: null,
  optionGroups: [
    {
      id: "size",
      name: "Tamaño",
      selection: "single" as const,
      required: true,
      maxSelections: null,
      options: [
        { id: "l", name: "Grande", priceDelta: 4000, isAvailable: true },
      ],
    },
  ],
};

const menu: Menu = {
  categories: [
    { id: "c", slug: "c", name: "C", sortOrder: 1, products: [product] },
  ],
};

const wrapper = ({ children }: { children: ReactNode }) => {
  const props = { menu, children };
  return createElement(MenuProvider, props);
};

const selections = [{ groupId: "size", optionIds: ["l"] }];

beforeEach(() => useCartStore.getState().clear());

describe("useCartSummary", () => {
  it("sums line totals using the current menu prices", () => {
    useCartStore
      .getState()
      .addItem({ productId: "p", selections, quantity: 2 });

    const { result } = renderHook(() => useCartSummary(), { wrapper });

    expect(result.current.lines[0]).toMatchObject({
      name: "Fresas",
      options: ["Grande"],
      unitPrice: 12000,
      lineTotal: 24000,
    });
    expect(result.current.subtotal).toBe(24000);
    expect(result.current.itemCount).toBe(2);
  });

  it("lists an unknown product as invalid and leaves it out of the subtotal", () => {
    useCartStore
      .getState()
      .addItem({ productId: "p", selections, quantity: 1 });
    useCartStore
      .getState()
      .addItem({ productId: "gone", selections: [], quantity: 3 });

    const { result } = renderHook(() => useCartSummary(), { wrapper });

    expect(result.current.invalidLines).toHaveLength(1);
    expect(result.current.subtotal).toBe(12000);
  });
});
