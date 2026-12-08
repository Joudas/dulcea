import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { CartLine, CartState } from "../types/cart.types";
import { createLineId } from "../utils/lineId";

export const MAX_QUANTITY = 20;
export const CART_STORAGE_KEY = "dulce-antojo-cart";

const clampQuantity = (quantity: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity)));

// localStorage can be edited by anyone, so its content is never trusted.
const persistedSchema = z.object({
  lines: z.array(
    z.object({
      lineId: z.string(),
      productId: z.string(),
      selections: z.array(
        z.object({ groupId: z.string(), optionIds: z.array(z.string()) }),
      ),
      quantity: z.number().int().min(1).max(MAX_QUANTITY),
    }),
  ),
});

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      addItem: (item) =>
        set(({ lines }) => {
          const lineId = createLineId(item);
          const existing = lines.find((line) => line.lineId === lineId);

          if (!existing) {
            const line: CartLine = {
              ...item,
              lineId,
              quantity: clampQuantity(item.quantity),
            };
            return { lines: [...lines, line] };
          }

          return {
            lines: lines.map((line) =>
              line === existing
                ? {
                    ...line,
                    quantity: clampQuantity(line.quantity + item.quantity),
                  }
                : line,
            ),
          };
        }),
      setQuantity: (lineId, quantity) =>
        set(({ lines }) => ({
          lines:
            quantity <= 0
              ? lines.filter((line) => line.lineId !== lineId)
              : lines.map((line) =>
                  line.lineId === lineId
                    ? { ...line, quantity: clampQuantity(quantity) }
                    : line,
                ),
        })),
      removeLine: (lineId) =>
        set(({ lines }) => ({
          lines: lines.filter((line) => line.lineId !== lineId),
        })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // The server has no localStorage: CartHydrator rehydrates after mount.
      skipHydration: true,
      partialize: ({ lines }) => ({ lines }),
      // Any version is passed on; `merge` decides whether the shape is usable.
      migrate: (persisted) => persisted as Pick<CartState, "lines">,
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        return parsed.success
          ? { ...current, lines: parsed.data.lines }
          : current;
      },
    },
  ),
);
