import { describe, expect, it } from "vitest";

import { createLineId } from "./lineId";

const size = { groupId: "size", optionIds: ["l"] };
const tops = { groupId: "tops", optionIds: ["a", "b"] };

describe("createLineId", () => {
  it("ignores the order of groups and options", () => {
    expect(createLineId({ productId: "p", selections: [size, tops] })).toBe(
      createLineId({
        productId: "p",
        selections: [{ groupId: "tops", optionIds: ["b", "a"] }, size],
      }),
    );
  });

  it("changes with different options or product", () => {
    const base = createLineId({ productId: "p", selections: [size] });
    expect(createLineId({ productId: "p", selections: [tops] })).not.toBe(base);
    expect(createLineId({ productId: "q", selections: [size] })).not.toBe(base);
  });
});
