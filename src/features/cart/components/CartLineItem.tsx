import { Trash2Icon } from "lucide-react";

import { formatCOP } from "@/shared/lib/formatCOP";
import { Button } from "@/shared/ui/atoms/button";
import { QuantityStepper } from "@/shared/ui/molecules/QuantityStepper";

import type { CartSummaryLine } from "../hooks/useCartSummary";

type CartLineItemProps = {
  line: CartSummaryLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

export function CartLineItem({
  line,
  onQuantityChange,
  onRemove,
}: CartLineItemProps) {
  return (
    <li className="flex flex-col gap-2 border-b pb-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">{line.name}</p>
          {line.options.length > 0 ? (
            <p className="text-muted-foreground">{line.options.join(", ")}</p>
          ) : null}
        </div>
        <p className="font-semibold tabular-nums">
          {formatCOP(line.lineTotal)}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3">
        <QuantityStepper
          value={line.quantity}
          onChange={onQuantityChange}
          label={`Cantidad de ${line.name}`}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Quitar ${line.name}`}
          onClick={onRemove}
        >
          <Trash2Icon />
        </Button>
      </div>
    </li>
  );
}
