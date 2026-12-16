"use client";

import { use } from "react";
import { DepthContext, ItemContext } from "@/registry/ferrite/lib/contexts/tree";

export function useTreeItem() {
  return { ...use(ItemContext), depth: use(DepthContext) };
}
