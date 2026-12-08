import { describe, expect, it } from "vitest";

import type { OptionGroup, Product, Selection } from "../types/menu.types";
import {
  calculateUnitPrice,
  getDefaultSelections,
  validateSelections,
} from "./pricing";

const size: OptionGroup = {
  id: "size",
  name: "Tamaño",
  selection: "single",
  required: true,
  maxSelections: null,
  options: [
    { id: "s", name: "Pequeño", priceDelta: 0, isAvailable: true },
    { id: "l", name: "Grande", priceDelta: 4000, isAvailable: true },
    { id: "xl", name: "Gigante", priceDelta: 6000, isAvailable: false },
  ],
};

const toppings: OptionGroup = {
  id: "toppings",
  name: "Toppings",
  selection: "multiple",
  required: false,
  maxSelections: 2,
  options: [
    { id: "t1", name: "Leche", priceDelta: 1000, isAvailable: true },
    { id: "t2", name: "Galleta", priceDelta: 1500, isAvailable: true },
    { id: "t3", name: "Almendras", priceDelta: 2500, isAvailable: true },
    { id: "t4", name: "Nutella", priceDelta: 3000, isAvailable: false },
  ],
};

const product: Product = {
  id: "p",
  categoryId: "c",
  slug: "p",
  name: "Fresas",
  description: "",
  basePrice: 8000,
  isAvailable: true,
  containsAlcohol: false,
  imageUrl: null,
  optionGroups: [size, toppings],
};

const sel = (groupId: string, ...optionIds: string[]): Selection => ({
  groupId,
  optionIds,
});

describe("validateSelections", () => {
  it("accepts a valid selection", () => {
    expect(
      validateSelections(product, [sel("size", "l"), sel("toppings", "t1")]),
    ).toEqual([]);
  });

  it("reports a missing required group", () => {
    expect(validateSelections(product, [sel("toppings", "t1")])).toEqual([
      { code: "missing-required", groupId: "size" },
    ]);
  });

  it("reports more options than maxSelections", () => {
    const errors = validateSelections(product, [
      sel("size", "s"),
      sel("toppings", "t1", "t2", "t3"),
    ]);
    expect(errors).toEqual([{ code: "too-many", groupId: "toppings" }]);
  });

  it("reports an unavailable option", () => {
    expect(validateSelections(product, [sel("size", "xl")])).toEqual([
      { code: "unavailable-option", groupId: "size", optionId: "xl" },
    ]);
  });

  it("reports an option id that belongs to another group", () => {
    expect(validateSelections(product, [sel("size", "t1")])).toEqual([
      { code: "unknown-option", groupId: "size", optionId: "t1" },
    ]);
  });

  it("reports two options in a single group", () => {
    expect(validateSelections(product, [sel("size", "s", "l")])).toEqual([
      { code: "too-many", groupId: "size" },
    ]);
  });

  it("reports a group that the product does not have", () => {
    expect(
      validateSelections(product, [sel("size", "s"), sel("ghost", "x")]),
    ).toEqual([{ code: "unknown-group", groupId: "ghost" }]);
  });
});

describe("calculateUnitPrice", () => {
  it("returns the base price when no option has a priceDelta", () => {
    const plain: Product = {
      ...product,
      optionGroups: [{ ...size, options: [size.options[0]] }],
    };
    expect(calculateUnitPrice(plain, [sel("size", "s")])).toBe(8000);
  });

  it("adds size and toppings to the base price", () => {
    expect(
      calculateUnitPrice(product, [
        sel("size", "l"),
        sel("toppings", "t1", "t2"),
      ]),
    ).toBe(8000 + 4000 + 1000 + 1500);
  });

  it("throws on invalid selections", () => {
    expect(() => calculateUnitPrice(product, [])).toThrow(/missing-required/);
  });
});

describe("getDefaultSelections", () => {
  it("pre-selects the first available option of required single groups only", () => {
    const withUnavailableFirst: Product = {
      ...product,
      optionGroups: [
        {
          ...size,
          options: [
            { id: "x", name: "Agotado", priceDelta: 0, isAvailable: false },
            ...size.options,
          ],
        },
        toppings,
      ],
    };
    expect(getDefaultSelections(withUnavailableFirst)).toEqual([
      sel("size", "s"),
      sel("toppings"),
    ]);
  });
});
