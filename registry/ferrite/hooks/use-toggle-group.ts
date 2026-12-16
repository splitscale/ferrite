"use client";

import { use } from "react";
import { ToggleGroupContext } from "@/registry/ferrite/lib/contexts/toggle-group";

export function useToggleGroup() {
  return use(ToggleGroupContext);
}
