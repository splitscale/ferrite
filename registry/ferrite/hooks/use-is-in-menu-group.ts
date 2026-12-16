"use client";

import { useContext } from "react";
import { MenuGroupContext } from "@/registry/ferrite/lib/contexts/menu-group";

export function useIsInMenuGroup(): boolean {
  return useContext(MenuGroupContext);
}
