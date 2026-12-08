import { formatCOP } from "@/shared/lib/formatCOP";
import { Button } from "@/shared/ui/atoms/button";
import { Checkbox } from "@/shared/ui/atoms/checkbox";
import { Label } from "@/shared/ui/atoms/label";
import { RadioGroup, RadioGroupItem } from "@/shared/ui/atoms/radio-group";

import type { Option, OptionGroup } from "../types/menu.types";

type OptionGroupFieldProps = {
  group: OptionGroup;
  /** Ids of the chosen options. */
  value: string[];
  onChange: (optionIds: string[]) => void;
};

function OptionText({ option }: { option: Option }) {
  return (
    <>
      <span className="flex-1">{option.name}</span>
      {!option.isAvailable ? (
        <span className="text-muted-foreground">Agotado</span>
      ) : option.priceDelta > 0 ? (
        <span className="text-muted-foreground tabular-nums">
          + {formatCOP(option.priceDelta)}
        </span>
      ) : null}
    </>
  );
}

const rowClassName =
  "w-full cursor-pointer rounded-lg border p-3 has-data-disabled:cursor-not-allowed has-data-disabled:opacity-60";

export function OptionGroupField({
  group,
  value,
  onChange,
}: OptionGroupFieldProps) {
  const isSingle = group.selection === "single";
  const maxReached =
    !isSingle &&
    group.maxSelections !== null &&
    value.length >= group.maxSelections;

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-1 flex w-full items-baseline justify-between gap-2 font-medium">
        <span>{group.name}</span>
        <span className="text-xs font-normal text-muted-foreground">
          {group.required
            ? "Obligatorio"
            : !isSingle && group.maxSelections !== null
              ? `Hasta ${group.maxSelections}`
              : "Opcional"}
        </span>
      </legend>
      {isSingle ? (
        <>
          <RadioGroup
            aria-label={group.name}
            value={value[0] ?? ""}
            onValueChange={(next) => onChange(next ? [String(next)] : [])}
          >
            {group.options.map((option) => (
              <Label key={option.id} className={rowClassName}>
                <RadioGroupItem
                  value={option.id}
                  disabled={!option.isAvailable}
                />
                <OptionText option={option} />
              </Label>
            ))}
          </RadioGroup>
          {!group.required && value.length > 0 ? (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="self-start"
              onClick={() => onChange([])}
            >
              Quitar {group.name.toLowerCase()}
            </Button>
          ) : null}
        </>
      ) : (
        <div className="flex flex-col gap-2">
          {group.options.map((option) => {
            const checked = value.includes(option.id);
            return (
              <Label key={option.id} className={rowClassName}>
                <Checkbox
                  checked={checked}
                  disabled={!option.isAvailable || (maxReached && !checked)}
                  onCheckedChange={(next) =>
                    onChange(
                      next
                        ? [...value, option.id]
                        : value.filter((id) => id !== option.id),
                    )
                  }
                />
                <OptionText option={option} />
              </Label>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}
