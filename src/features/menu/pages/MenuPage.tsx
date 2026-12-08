import { CategoryNav } from "../components/CategoryNav";
import { CategorySection } from "../components/CategorySection";
import { MenuAwning } from "../components/MenuAwning";
import { getMenu } from "../services/menuService";

/** Container: fetches the cached menu and renders the presentational sections. */
export async function MenuPage() {
  const menu = await getMenu();

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      {/* Full-bleed awning inside the max-w container: cancels the main padding. */}
      <div className="-mx-4 -mt-8 overflow-hidden">
        <MenuAwning />
      </div>
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance text-primary sm:text-5xl">
          Nuestro menú
        </h1>
        <p className="max-w-[60ch] text-muted-foreground">
          Elige tu antojo y personalízalo a tu gusto.
        </p>
      </header>
      {/* From lg the categories become a column beside the sections. */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[13rem_1fr] lg:gap-8">
        <CategoryNav categories={menu.categories} />
        <div className="flex min-w-0 flex-col gap-10">
          {menu.categories.map((category) => (
            <CategorySection key={category.id} category={category} />
          ))}
        </div>
      </div>
    </div>
  );
}
