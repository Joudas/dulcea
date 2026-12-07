import { describe, expect, it } from "vitest";

import { mockCategories, mockProducts } from "../data/menu.mock";
import type { Category, Product } from "../types/menu.types";
import { buildMenu } from "./buildMenu";

const category = (id: string, sortOrder: number): Category => ({
  id,
  slug: id,
  name: id,
  sortOrder,
});

const product = (id: string, categoryId: string): Product => ({
  id,
  categoryId,
  slug: id,
  name: id,
  description: "",
  basePrice: 1000,
  isAvailable: true,
  containsAlcohol: false,
  imageUrl: null,
  optionGroups: [],
});

describe("buildMenu", () => {
  it("sorts categories by sortOrder", () => {
    const menu = buildMenu(
      [category("c", 3), category("a", 1), category("b", 2)],
      [],
    );

    expect(menu.categories.map((c) => c.id)).toEqual(["a", "b", "c"]);
  });

  it("groups each product under its category, keeping source order", () => {
    const menu = buildMenu(
      [category("a", 1), category("b", 2)],
      [product("p1", "b"), product("p2", "a"), product("p3", "b")],
    );

    expect(menu.categories[0].products.map((p) => p.id)).toEqual(["p2"]);
    expect(menu.categories[1].products.map((p) => p.id)).toEqual(["p1", "p3"]);
  });

  it("does not mutate the input categories", () => {
    const categories = [category("b", 2), category("a", 1)];
    buildMenu(categories, []);

    expect(categories.map((c) => c.id)).toEqual(["b", "a"]);
  });
});

describe("mock menu data", () => {
  const isNonNegativeInteger = (value: number) =>
    Number.isInteger(value) && value >= 0;

  it("has the four categories in display order", () => {
    const menu = buildMenu(mockCategories, mockProducts);

    expect(menu.categories.map((c) => c.name)).toEqual([
      "Obleas",
      "Fresas con crema",
      "Micheladas",
      "Bebidas",
    ]);
  });

  it("assigns every product to an existing category", () => {
    const categoryIds = new Set(mockCategories.map((c) => c.id));

    for (const p of mockProducts) {
      expect(categoryIds, p.id).toContain(p.categoryId);
    }
  });

  it("uses non-negative integer COP for every basePrice and priceDelta", () => {
    for (const p of mockProducts) {
      expect(isNonNegativeInteger(p.basePrice), p.id).toBe(true);
      for (const group of p.optionGroups) {
        for (const option of group.options) {
          expect(isNonNegativeInteger(option.priceDelta), option.id).toBe(true);
        }
      }
    }
  });

  it("gives every required single-choice group at least one available option", () => {
    const requiredSingleGroups = mockProducts.flatMap((p) =>
      p.optionGroups.filter((g) => g.selection === "single" && g.required),
    );

    expect(requiredSingleGroups.length).toBeGreaterThan(0);
    for (const group of requiredSingleGroups) {
      expect(
        group.options.some((o) => o.isAvailable),
        group.id,
      ).toBe(true);
    }
  });

  it("has unique ids across products, groups and options", () => {
    const ids = mockProducts.flatMap((p) => [
      p.id,
      ...p.optionGroups.flatMap((g) => [g.id, ...g.options.map((o) => o.id)]),
    ]);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("includes a sold-out product and an unavailable option to exercise the UI", () => {
    expect(mockProducts.some((p) => !p.isAvailable)).toBe(true);
    expect(
      mockProducts.some((p) =>
        p.optionGroups.some((g) => g.options.some((o) => !o.isAvailable)),
      ),
    ).toBe(true);
  });
});
