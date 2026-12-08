"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { ConfiguredItem, Menu } from "../types/menu.types";

const ignoreItem = () => {};

const MenuContext = createContext<Menu | null>(null);
const AddItemContext =
  createContext<(item: ConfiguredItem) => void>(ignoreItem);

type MenuProviderProps = {
  menu: Menu;
  /** What "Agregar" does. Injected so the menu does not depend on the cart. */
  onAddItem?: (item: ConfiguredItem) => void;
  children: ReactNode;
};

export function MenuProvider({
  menu,
  onAddItem = ignoreItem,
  children,
}: MenuProviderProps) {
  return (
    <MenuContext.Provider value={menu}>
      <AddItemContext.Provider value={onAddItem}>
        {children}
      </AddItemContext.Provider>
    </MenuContext.Provider>
  );
}

export function useMenu(): Menu {
  const menu = useContext(MenuContext);
  if (!menu) throw new Error("useMenu must be used within a MenuProvider.");
  return menu;
}

export const useAddItem = () => useContext(AddItemContext);
