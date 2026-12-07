import { describe, expect, it } from "vitest";

import { formatCOP } from "./formatCOP";

// Intl uses a non-breaking space between symbol and amount; normalize it for readable assertions.
const normalize = (value: string) => value.replace(/ /g, " ");

describe("formatCOP", () => {
  it("formats thousands with a dot separator and the peso sign", () => {
    expect(normalize(formatCOP(12000))).toBe("$ 12.000");
  });

  it("formats zero", () => {
    expect(normalize(formatCOP(0))).toBe("$ 0");
  });

  it("never shows decimals", () => {
    expect(normalize(formatCOP(12500))).toBe("$ 12.500");
    expect(formatCOP(12500)).not.toMatch(/,\d{2}$/);
  });
});
