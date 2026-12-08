import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Product } from "../types/menu.types";
import { ProductCustomizerContainer } from "./ProductCustomizerContainer";

const toppings = Array.from({ length: 6 }, (_, i) => ({
  id: `t${i + 1}`,
  name: `Topping ${i + 1}`,
  priceDelta: 1000,
  isAvailable: true,
}));

const product: Product = {
  id: "p1",
  categoryId: "c",
  slug: "fresas",
  name: "Fresas con crema",
  description: "Fresas frescas.",
  basePrice: 8000,
  isAvailable: true,
  containsAlcohol: false,
  imageUrl: null,
  optionGroups: [
    {
      id: "size",
      name: "Tamaño",
      selection: "single",
      required: true,
      maxSelections: null,
      options: [
        { id: "s", name: "Pequeño", priceDelta: 0, isAvailable: true },
        { id: "l", name: "Grande", priceDelta: 4000, isAvailable: true },
      ],
    },
    {
      id: "tops",
      name: "Toppings",
      selection: "multiple",
      required: false,
      maxSelections: 5,
      options: toppings,
    },
  ],
};

// Intl uses a non-breaking space between symbol and amount.
const text = (el: HTMLElement) => (el.textContent ?? "").replace(/ /g, " ");

function setup() {
  const onAdd = vi.fn();
  const onOpenChange = vi.fn();
  render(
    <ProductCustomizerContainer
      product={product}
      open
      onOpenChange={onOpenChange}
      onAdd={onAdd}
    />,
  );
  const user = { click: async (el: Element) => void fireEvent.click(el) };
  return { onAdd, onOpenChange, user };
}

beforeEach(() => {
  // Desktop layout (Dialog); jsdom has no matchMedia.
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: true,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
});

describe("ProductCustomizerContainer", () => {
  it("pre-selects the first required size and shows the total on the button", () => {
    setup();
    expect(screen.getByRole("radio", { name: /Pequeño/ })).toBeChecked();
    expect(text(screen.getByRole("button", { name: /^Agregar/ }))).toBe(
      "Agregar · $ 8.000",
    );
  });

  it("updates the total when the size changes", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("radio", { name: /Grande/ }));
    expect(text(screen.getByRole("button", { name: /^Agregar/ }))).toBe(
      "Agregar · $ 12.000",
    );
  });

  it("disables the remaining toppings once the max is reached", async () => {
    const { user } = setup();
    for (let i = 1; i <= 5; i++) {
      await user.click(
        screen.getByRole("checkbox", { name: new RegExp(`^Topping ${i}\\b`) }),
      );
    }
    expect(screen.getByRole("checkbox", { name: /Topping 6/ })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    expect(
      screen.getByRole("checkbox", { name: /^Topping 1\b/ }),
    ).not.toHaveAttribute("aria-disabled", "true");
  });

  it("keeps the quantity between 1 and 20", async () => {
    const { user } = setup();
    const dec = screen.getByRole("button", { name: "Disminuir cantidad" });
    const inc = screen.getByRole("button", { name: "Aumentar cantidad" });
    expect(dec).toBeDisabled();
    for (let i = 0; i < 25; i++)
      if (!inc.hasAttribute("disabled")) await user.click(inc);
    expect(
      within(screen.getByRole("group", { name: "Cantidad" })).getByRole(
        "status",
      ),
    ).toHaveTextContent("20");
    expect(inc).toBeDisabled();
  });

  it("calls onAdd with a ConfiguredItem that has no price field and closes", async () => {
    const { user, onAdd, onOpenChange } = setup();
    await user.click(screen.getByRole("radio", { name: /Grande/ }));
    await user.click(screen.getByRole("checkbox", { name: /Topping 2/ }));
    await user.click(screen.getByRole("button", { name: "Aumentar cantidad" }));
    await user.click(screen.getByRole("button", { name: /^Agregar/ }));

    expect(onAdd).toHaveBeenCalledWith({
      productId: "p1",
      selections: [
        { groupId: "size", optionIds: ["l"] },
        { groupId: "tops", optionIds: ["t2"] },
      ],
      quantity: 2,
    });
    expect(Object.keys(onAdd.mock.calls[0][0])).not.toContain("price");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
