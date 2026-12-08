"use client";

import { useState, type ReactNode } from "react";

import { formatCOP } from "@/shared/lib/formatCOP";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { Button } from "@/shared/ui/atoms/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/atoms/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/atoms/drawer";
import { QuantityStepper } from "@/shared/ui/molecules/QuantityStepper";

import type { ConfiguredItem, Product, Selection } from "../types/menu.types";
import {
  calculateUnitPrice,
  getDefaultSelections,
  validateSelections,
} from "../utils/pricing";
import { OptionGroupField } from "./OptionGroupField";
import { PriceSummary } from "./PriceSummary";

type ProductCustomizerContainerProps = {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Receives the configured item (never a price) and the dialog closes. */
  onAdd: (item: ConfiguredItem) => void;
};

/** Container: owns selection and quantity state; everything it renders is presentational. */
export function ProductCustomizerContainer({
  product,
  open,
  onOpenChange,
  onAdd,
}: ProductCustomizerContainerProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [selections, setSelections] = useState<Selection[]>(() =>
    getDefaultSelections(product),
  );
  const [quantity, setQuantity] = useState(1);

  // Start from a clean configuration every time the overlay opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSelections(getDefaultSelections(product));
      setQuantity(1);
    }
  }

  const isValid = validateSelections(product, selections).length === 0;
  const unitPrice = isValid ? calculateUnitPrice(product, selections) : null;

  const setGroup = (groupId: string, optionIds: string[]) =>
    setSelections((current) =>
      current.map((selection) =>
        selection.groupId === groupId ? { ...selection, optionIds } : selection,
      ),
    );

  const handleAdd = () => {
    if (!isValid) return;
    onAdd({
      productId: product.id,
      selections: selections.filter(
        (selection) => selection.optionIds.length > 0,
      ),
      quantity,
    });
    onOpenChange(false);
  };

  const body: ReactNode = (
    <>
      <div className="flex max-h-[60dvh] flex-col gap-5 overflow-y-auto px-1 py-1">
        {product.optionGroups.map((group) => (
          <OptionGroupField
            key={group.id}
            group={group}
            value={
              selections.find((selection) => selection.groupId === group.id)
                ?.optionIds ?? []
            }
            onChange={(optionIds) => setGroup(group.id, optionIds)}
          />
        ))}
        <div className="flex items-center justify-between gap-4">
          <span className="font-medium">Cantidad</span>
          <QuantityStepper value={quantity} onChange={setQuantity} />
        </div>
      </div>
      <div className="flex flex-col gap-3 border-t pt-3">
        {unitPrice !== null ? (
          <PriceSummary unitPrice={unitPrice} quantity={quantity} />
        ) : null}
        <Button
          type="button"
          size="lg"
          className="h-11 w-full text-base"
          disabled={!isValid}
          onClick={handleAdd}
        >
          {unitPrice !== null
            ? `Agregar · ${formatCOP(unitPrice * quantity)}`
            : "Agregar"}
        </Button>
      </div>
    </>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{product.name}</DialogTitle>
            <DialogDescription>{product.description}</DialogDescription>
          </DialogHeader>
          {body}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="gap-3 px-4 pb-4">
        <DrawerHeader className="px-0">
          <DrawerTitle>{product.name}</DrawerTitle>
          <DrawerDescription>{product.description}</DrawerDescription>
        </DrawerHeader>
        {body}
      </DrawerContent>
    </Drawer>
  );
}
