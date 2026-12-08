import { MinusIcon, PlusIcon } from "lucide-react";

import { Button } from "@/shared/ui/atoms/button";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Accessible name of the control; set it when several steppers share a screen. */
  label?: string;
};

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  label = "Cantidad",
}: QuantityStepperProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next));

  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Disminuir cantidad"
        disabled={value <= min}
        onClick={() => onChange(clamp(value - 1))}
      >
        <MinusIcon />
      </Button>
      <output
        aria-live="polite"
        className="min-w-8 text-center font-semibold tabular-nums"
      >
        {value}
      </output>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Aumentar cantidad"
        disabled={value >= max}
        onClick={() => onChange(clamp(value + 1))}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}
