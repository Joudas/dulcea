import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteHeader } from "./SiteHeader";

describe("SiteHeader", () => {
  it("renders the brand name as a link to the home page", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Dulce Antojo" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("renders the content passed in the actions slot", () => {
    render(<SiteHeader actions={<button type="button">Carrito</button>} />);

    expect(screen.getByRole("button", { name: "Carrito" })).toBeInTheDocument();
  });
});
