import { beforeEach, describe, expect, it } from "vitest";

import { CART_STORAGE_KEY, useCartStore } from "./cartStore";

const item = {
  productId: "p",
  selections: [{ groupId: "size", optionIds: ["l"] }],
  quantity: 1,
};

const state = () => useCartStore.getState();

beforeEach(() => {
  state().clear();
  localStorage.clear();
});

describe("useCartStore", () => {
  it("merges identical lines", () => {
    state().addItem(item);
    state().addItem(item);
    expect(state().lines).toHaveLength(1);
    expect(state().lines[0].quantity).toBe(2);
  });

  it("removes the line when the quantity is set to 0", () => {
    state().addItem(item);
    state().setQuantity(state().lines[0].lineId, 0);
    expect(state().lines).toEqual([]);
  });

  it("clamps the quantity at 20", () => {
    state().addItem({ ...item, quantity: 15 });
    state().addItem({ ...item, quantity: 15 });
    expect(state().lines[0].quantity).toBe(20);
    state().setQuantity(state().lines[0].lineId, 99);
    expect(state().lines[0].quantity).toBe(20);
  });

  it("empties the cart", () => {
    state().addItem(item);
    state().clear();
    expect(state().lines).toEqual([]);
  });

  it("restores a valid persisted cart", async () => {
    const line = { ...item, lineId: "x" };
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({ state: { lines: [line] }, version: 1 }),
    );
    await useCartStore.persist.rehydrate();
    expect(state().lines).toEqual([line]);
  });

  it.each([
    ["wrong shape", JSON.stringify({ state: { lines: "x" }, version: 1 })],
    ["not JSON", "garbage{"],
  ])("discards persisted data with %s", async (_, raw) => {
    localStorage.setItem(CART_STORAGE_KEY, raw);
    await useCartStore.persist.rehydrate();
    expect(state().lines).toEqual([]);
  });
});
