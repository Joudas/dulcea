import { formatCOP } from "@/shared/lib/formatCOP";
import { cn } from "@/shared/lib/utils";
import { Badge } from "@/shared/ui/atoms/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/ui/atoms/card";

import type { Product } from "../types/menu.types";
import { getCategoryVisual } from "../utils/categoryVisuals";
import { getStartingPrice } from "../utils/getStartingPrice";

type ProductCardProps = {
  product: Product;
  /** Used to pick the placeholder image while products have no photo. */
  categorySlug: string;
};

export function ProductCard({ product, categorySlug }: ProductCardProps) {
  const { icon: Icon, tileClassName } = getCategoryVisual(categorySlug);
  const titleId = `product-${product.id}-title`;
  const isSoldOut = !product.isAvailable;

  return (
    <Card
      role="group"
      aria-labelledby={titleId}
      aria-disabled={isSoldOut || undefined}
      className={cn("h-full pt-0", isSoldOut && "opacity-60 grayscale")}
    >
      {/* Fixed aspect ratio keeps the layout stable with or without an image. */}
      <div className="relative aspect-[4/3] w-full">
        {product.imageUrl ? (
          // Real images are decided later; plain img keeps this branch dependency-free.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt=""
            className="size-full object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className={cn(
              "flex size-full items-center justify-center",
              tileClassName,
            )}
          >
            <Icon className="size-12" strokeWidth={1.5} />
          </div>
        )}
        {isSoldOut ? (
          <Badge variant="secondary" className="absolute top-3 left-3">
            Agotado
          </Badge>
        ) : null}
      </div>
      <CardHeader>
        <CardTitle id={titleId} className="text-lg">
          {product.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        <p className="text-muted-foreground">{product.description}</p>
        <p className="font-semibold text-primary">
          Desde {formatCOP(getStartingPrice(product))}
        </p>
      </CardContent>
    </Card>
  );
}
