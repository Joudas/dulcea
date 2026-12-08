"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { formatCOP } from "@/shared/lib/formatCOP";
import { cn } from "@/shared/lib/utils";
import { Badge } from "@/shared/ui/atoms/badge";
import { Card } from "@/shared/ui/atoms/card";

import type { Product } from "../types/menu.types";
import { getCategoryVisual } from "../utils/categoryVisuals";
import { getStartingPrice } from "../utils/getStartingPrice";
import { useAddItem } from "./MenuProvider";
import { ProductCustomizerContainer } from "./ProductCustomizerContainer";

type ProductCardProps = {
  product: Product;
  /** Used to pick the placeholder image while products have no photo. */
  categorySlug: string;
};

export function ProductCard({ product, categorySlug }: ProductCardProps) {
  const addItem = useAddItem();
  const [open, setOpen] = useState(false);
  const { icon: Icon, tileClassName } = getCategoryVisual(categorySlug);
  const titleId = `product-${product.id}-title`;
  const isSoldOut = !product.isAvailable;

  return (
    <>
      <Card
        role="group"
        aria-labelledby={titleId}
        aria-disabled={isSoldOut || undefined}
        className={cn(
          "relative h-full flex-row items-center gap-3 p-3",
          !isSoldOut && "transition-shadow duration-200 hover:shadow-md",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3
            id={titleId}
            className="font-heading text-base leading-snug font-medium text-balance"
          >
            {isSoldOut ? (
              product.name
            ) : (
              // Stretched button: the whole card is clickable and keyboard focusable.
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
                className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
              >
                {product.name}
              </button>
            )}
          </h3>
          <p className="line-clamp-2 text-muted-foreground">
            {product.description}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <p className="font-semibold tabular-nums">
              Desde {formatCOP(getStartingPrice(product))}
            </p>
            {isSoldOut ? <Badge variant="secondary">Agotado</Badge> : null}
          </div>
        </div>
        {/* Fixed square keeps the layout stable with or without an image. */}
        <div className="relative size-24 shrink-0 lg:size-28">
          <div
            className={cn(
              "size-full overflow-hidden rounded-lg",
              isSoldOut && "opacity-60 grayscale",
            )}
          >
            {product.imageUrl ? (
              // Real images are decided later; switch to next/image (fill) when they land.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.imageUrl}
                alt=""
                width={224}
                height={224}
                loading="lazy"
                className="size-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className={cn(
                  "relative flex size-full items-center justify-center",
                  tileClassName,
                )}
              >
                {/* Diagonal line pattern drawn with the tile's own text color. */}
                <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,currentColor_0_1px,transparent_1px_14px)] opacity-[0.12]" />
                <Icon className="relative size-9" strokeWidth={1.5} />
              </div>
            )}
          </div>
          {isSoldOut ? null : (
            // Visual cue only: clicks fall through to the stretched button.
            <span
              data-slot="add-cue"
              aria-hidden="true"
              className="pointer-events-none absolute -right-1 -bottom-1 flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-card"
            >
              <Plus className="size-5" />
            </span>
          )}
        </div>
      </Card>
      {isSoldOut ? null : (
        <ProductCustomizerContainer
          product={product}
          open={open}
          onOpenChange={setOpen}
          onAdd={addItem}
        />
      )}
    </>
  );
}
