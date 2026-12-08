import { formatCOP } from "@/shared/lib/formatCOP";

type PriceSummaryProps = {
  unitPrice: number;
  quantity: number;
};

/** Preview only: the server recomputes the real price at checkout. */
export function PriceSummary({ unitPrice, quantity }: PriceSummaryProps) {
  return (
    <p className="flex flex-wrap items-baseline justify-between gap-2 tabular-nums">
      <span className="text-muted-foreground">
        {formatCOP(unitPrice)} × {quantity}
      </span>
      <span className="text-lg font-semibold">
        {formatCOP(unitPrice * quantity)}
      </span>
    </p>
  );
}
