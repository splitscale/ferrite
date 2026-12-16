"use client";

import { useContext } from "react";
import { MenuGroupContext } from "@/lib/contexts/menu-group";

export function useIsInMenuGroup(): boolean {
  return useContext(MenuGroupContext);
}
