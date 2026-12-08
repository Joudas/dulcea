import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Product } from "../types/menu.types";
import { ProductCard } from "./ProductCard";

// Intl uses a non-breaking space between symbol and amount.
const normalize = (value: string | null) =>
  (value ?? "").replace(/\u00a0/g, " ");

const baseProduct: Product = {
  id: "prod-test",
  categoryId: "cat-fresas",
  slug: "fresas-clasicas",
  name: "Fresas clásicas",
  description: "Fresas frescas con crema batida.",
  basePrice: 8000,
  isAvailable: true,
  containsAlcohol: false,
  imageUrl: null,
  optionGroups: [],
};

describe("ProductCard", () => {
  it("shows the name, description and starting price formatted in COP", () => {
    render(
      <ProductCard product={baseProduct} categorySlug="fresas-con-crema" />,
    );

    const card = screen.getByRole("group", { name: "Fresas clásicas" });
    expect(card).toHaveTextContent("Fresas frescas con crema batida.");
    expect(normalize(card.textContent)).toContain("Desde $ 8.000");
  });

  it("adds the cheapest available required size to the starting price", () => {
    const product: Product = {
      ...baseProduct,
      optionGroups: [
        {
          id: "size",
          name: "Tamaño",
          selection: "single",
          required: true,
          maxSelections: null,
          options: [
            { id: "s", name: "Pequeño", priceDelta: 1000, isAvailable: false },
            { id: "m", name: "Mediano", priceDelta: 2000, isAvailable: true },
            { id: "l", name: "Grande", priceDelta: 4000, isAvailable: true },
          ],
        },
        {
          id: "toppings",
          name: "Toppings",
          selection: "multiple",
          required: false,
          maxSelections: null,
          options: [
            { id: "t", name: "Chocolate", priceDelta: 500, isAvailable: true },
          ],
        },
      ],
    };

    render(<ProductCard product={product} categorySlug="fresas-con-crema" />);

    expect(normalize(screen.getByRole("group").textContent)).toContain(
      "Desde $ 10.000",
    );
  });

  it("exposes the product name as a level-3 heading", () => {
    render(
      <ProductCard product={baseProduct} categorySlug="fresas-con-crema" />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Fresas clásicas" }),
    ).toBeInTheDocument();
  });

  it("shows 'Agotado' and aria-disabled when the product is not available", () => {
    render(
      <ProductCard
        product={{ ...baseProduct, isAvailable: false }}
        categorySlug="fresas-con-crema"
      />,
    );

    const card = screen.getByRole("group", { name: "Fresas clásicas" });
    expect(card).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Agotado")).toBeInTheDocument();
  });

  it("does not show 'Agotado' nor aria-disabled when the product is available", () => {
    render(
      <ProductCard product={baseProduct} categorySlug="fresas-con-crema" />,
    );

    expect(screen.getByRole("group")).not.toHaveAttribute("aria-disabled");
    expect(screen.queryByText("Agotado")).not.toBeInTheDocument();
  });

  it("exposes a single control and a decorative add cue when available", () => {
    const { container } = render(
      <ProductCard product={baseProduct} categorySlug="fresas-con-crema" />,
    );

    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Fresas clásicas" }),
    ).toBeInTheDocument();
    expect(container.querySelector('[data-slot="add-cue"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("has no control nor add cue when sold out", () => {
    const { container } = render(
      <ProductCard
        product={{ ...baseProduct, isAvailable: false }}
        categorySlug="fresas-con-crema"
      />,
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="add-cue"]')).toBeNull();
  });
});
