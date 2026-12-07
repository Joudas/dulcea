const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

/** Formats an integer amount of Colombian pesos, e.g. 12000 → "$ 12.000". */
export function formatCOP(amount: number): string {
  return copFormatter.format(amount);
}
