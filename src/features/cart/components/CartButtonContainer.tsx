"use client";

import { ShoppingBagIcon } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/shared/ui/atoms/badge";
import { Button } from "@/shared/ui/atoms/button";

import { useCartSummary } from "../hooks/useCartSummary";
import { useCartStore } from "../store/cartStore";
import { CartSheet } from "./CartSheet";

/** Container: connects the header button and the sheet to the store. */
export function CartButtonContainer() {
  const [open, setOpen] = useState(false);
  const { lines, invalidLines, subtotal, itemCount } = useCartSummary();
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeLine = useCartStore((state) => state.removeLine);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="relative size-10"
        aria-label={`Carrito, ${itemCount} ${itemCount === 1 ? "producto" : "productos"}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <ShoppingBagIcon />
        {itemCount > 0 ? (
          <Badge
            aria-hidden="true"
            className="absolute -top-2 -right-2 tabular-nums"
          >
            {itemCount}
          </Badge>
        ) : null}
      </Button>
      <CartSheet
        open={open}
        onOpenChange={setOpen}
        lines={lines}
        invalidLines={invalidLines}
        subtotal={subtotal}
        onQuantityChange={setQuantity}
        onRemove={removeLine}
      />
    </>
  );
}
