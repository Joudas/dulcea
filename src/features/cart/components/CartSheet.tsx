import Link from "next/link";

import { formatCOP } from "@/shared/lib/formatCOP";
import { Button, buttonVariants } from "@/shared/ui/atoms/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/atoms/sheet";
import { cn } from "@/shared/lib/utils";

import type { CartSummaryLine, InvalidCartLine } from "../hooks/useCartSummary";
import { CartLineItem } from "./CartLineItem";

type CartSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lines: CartSummaryLine[];
  invalidLines: InvalidCartLine[];
  subtotal: number;
  onQuantityChange: (lineId: string, quantity: number) => void;
  onRemove: (lineId: string) => void;
};

export function CartSheet({
  open,
  onOpenChange,
  lines,
  invalidLines,
  subtotal,
  onQuantityChange,
  onRemove,
}: CartSheetProps) {
  const isEmpty = lines.length === 0 && invalidLines.length === 0;
  const canContinue = lines.length > 0 && invalidLines.length === 0;
  const continueClassName = cn(
    buttonVariants({ size: "lg" }),
    "h-11 w-full text-base",
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="data-[side=right]:w-full">
        <SheetHeader>
          <SheetTitle>Tu carrito</SheetTitle>
          <SheetDescription>
            {isEmpty
              ? "Aún no has agregado productos."
              : "Revisa tu pedido antes de continuar."}
          </SheetDescription>
        </SheetHeader>
        <ul className="flex flex-1 flex-col gap-3 overflow-y-auto px-4">
          {invalidLines.map((line) => (
            <li
              key={line.lineId}
              className="flex items-center justify-between gap-3 rounded-lg border border-destructive/40 p-3"
            >
              <div>
                <p className="font-medium">{line.name}</p>
                <p className="text-destructive">
                  Ya no está disponible. Quítalo para continuar.
                </p>
              </div>
              <Button
                type="button"
                variant="destructive"
                aria-label={`Quitar ${line.name}`}
                onClick={() => onRemove(line.lineId)}
              >
                Quitar
              </Button>
            </li>
          ))}
          {lines.map((line) => (
            <CartLineItem
              key={line.lineId}
              line={line}
              onQuantityChange={(quantity) =>
                onQuantityChange(line.lineId, quantity)
              }
              onRemove={() => onRemove(line.lineId)}
            />
          ))}
        </ul>
        {isEmpty ? null : (
          <SheetFooter className="border-t">
            <p className="flex justify-between text-lg font-semibold">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCOP(subtotal)}</span>
            </p>
            {canContinue ? (
              <Link
                href="/checkout"
                className={continueClassName}
                onClick={() => onOpenChange(false)}
              >
                Continuar
              </Link>
            ) : (
              <Button type="button" disabled className="h-11 w-full text-base">
                Continuar
              </Button>
            )}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
