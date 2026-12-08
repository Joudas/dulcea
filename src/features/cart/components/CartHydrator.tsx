"use client";

import { useEffect } from "react";

import { useCartStore } from "../store/cartStore";

/** Loads the persisted cart after mount, so server and client HTML match. */
export function CartHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
  }, []);

  return null;
}
