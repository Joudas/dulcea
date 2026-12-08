"use client";

import type { ReactNode } from "react";

import { CartHydrator, useCartStore } from "@/features/cart";
import { MenuProvider, type ConfiguredItem, type Menu } from "@/features/menu";
import { toast, Toaster } from "@/shared/ui/atoms/toast";

type AppProvidersProps = {
  menu: Menu;
  children: ReactNode;
};

// Composition point: the menu never imports the cart, so the two are wired here.
function addToCart(item: ConfiguredItem) {
  useCartStore.getState().addItem(item);
  toast.add({ title: "Agregado al carrito", type: "success" });
}

export function AppProviders({ menu, children }: AppProvidersProps) {
  return (
    <MenuProvider menu={menu} onAddItem={addToCart}>
      <CartHydrator />
      {children}
      <Toaster />
    </MenuProvider>
  );
}
