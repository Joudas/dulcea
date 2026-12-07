import { cacheLife } from "next/cache";

import { mockCategories, mockProducts } from "../data/menu.mock";
import type { Menu } from "../types/menu.types";
import { buildMenu } from "../utils/buildMenu";

/**
 * Returns the full menu. Phase 1 reads mock data; Phase 2 swaps only this body for Supabase.
 * The menu is the same for every customer, so it is cached and prerendered.
 */
export async function getMenu(): Promise<Menu> {
  "use cache";
  cacheLife("hours");

  return buildMenu(mockCategories, mockProducts);
}
