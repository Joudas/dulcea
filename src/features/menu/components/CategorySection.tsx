import type { MenuCategory } from "../types/menu.types";
import { ProductCard } from "./ProductCard";

type CategorySectionProps = {
  category: MenuCategory;
};

export function CategorySection({ category }: CategorySectionProps) {
  const headingId = `${category.slug}-heading`;

  return (
    <section
      id={category.slug}
      aria-labelledby={headingId}
      // Leaves room for the sticky header and category nav when jumping to the anchor.
      className="scroll-mt-32"
    >
      <h2 id={headingId} className="mb-4 text-2xl font-semibold tracking-tight">
        {category.name}
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {category.products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} categorySlug={category.slug} />
          </li>
        ))}
      </ul>
    </section>
  );
}
