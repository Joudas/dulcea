import type { MenuCategory } from "../types/menu.types";
import { ProductCard } from "./ProductCard";

type CategorySectionProps = {
  category: MenuCategory;
};

export function CategorySection({ category }: CategorySectionProps) {
  const headingId = `${category.slug}-heading`;

  return (
    <section id={category.slug} aria-labelledby={headingId}>
      <h2
        id={headingId}
        className="mb-3 text-2xl font-semibold tracking-tight text-balance lg:text-3xl"
      >
        {category.name}
      </h2>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {category.products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} categorySlug={category.slug} />
          </li>
        ))}
      </ul>
    </section>
  );
}
