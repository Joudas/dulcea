import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CategoryNav } from "./CategoryNav";

const categories = [
  { id: "a", slug: "obleas", name: "Obleas" },
  { id: "b", slug: "bebidas", name: "Bebidas" },
];

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let trigger: ObserverCallback;

beforeEach(() => {
  document.body.innerHTML = "";
  for (const { slug } of categories) {
    const section = document.createElement("section");
    section.id = slug;
    document.body.appendChild(section);
  }
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: ObserverCallback) {
        trigger = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
});

describe("CategoryNav", () => {
  it("links every chip to its section anchor", () => {
    render(<CategoryNav categories={categories} />);

    expect(screen.getByRole("link", { name: "Obleas" })).toHaveAttribute(
      "href",
      "#obleas",
    );
    expect(screen.getByRole("link", { name: "Bebidas" })).toHaveAttribute(
      "href",
      "#bebidas",
    );
  });

  it("marks no chip as current before any section is observed", () => {
    render(<CategoryNav categories={categories} />);

    for (const link of screen.getAllByRole("link")) {
      expect(link).not.toHaveAttribute("aria-current");
    }
  });

  it("marks the chip of the visible section as current", async () => {
    const { act } = await import("@testing-library/react");
    render(<CategoryNav categories={categories} />);

    act(() =>
      trigger([
        {
          isIntersecting: true,
          target: document.getElementById("bebidas") as Element,
        },
      ]),
    );

    expect(screen.getByRole("link", { name: "Bebidas" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("link", { name: "Obleas" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("scrolls the row so the current chip is visible", async () => {
    const { act } = await import("@testing-library/react");
    render(<CategoryNav categories={categories} />);
    const list = screen.getByRole("list");
    const chip = screen.getByRole("link", { name: "Bebidas" });
    list.getBoundingClientRect = () => ({ left: 0, right: 300 }) as DOMRect;
    chip.getBoundingClientRect = () => ({ left: 350, right: 430 }) as DOMRect;

    act(() =>
      trigger([
        {
          isIntersecting: true,
          target: document.getElementById("bebidas") as Element,
        },
      ]),
    );

    // Overflow past the right edge plus the 16px row padding.
    expect(list.scrollLeft).toBe(146);
  });

  it("marks the last category when the page is scrolled to the bottom", async () => {
    const { act, fireEvent } = await import("@testing-library/react");
    render(<CategoryNav categories={categories} />);
    vi.stubGlobal("scrollY", 500);
    vi.spyOn(
      document.documentElement,
      "scrollHeight",
      "get",
    ).mockReturnValue(500 + window.innerHeight);

    act(() => void fireEvent.scroll(window));

    expect(screen.getByRole("link", { name: "Bebidas" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
});
