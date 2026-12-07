import { CategoryNav } from "../components/CategoryNav";
import { CategorySection } from "../components/CategorySection";
import { getMenu } from "../services/menuService";

/** Container: fetches the cached menu and renders the presentational sections. */
export async function MenuPage() {
  const menu = await getMenu();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
          Nuestro menú
        </h1>
        <p className="text-muted-foreground">
          Elige tu antojo y personalízalo a tu gusto.
        </p>
      </header>
      <CategoryNav categories={menu.categories} />
      <div className="flex flex-col gap-12">
        {menu.categories.map((category) => (
          <CategorySection key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
