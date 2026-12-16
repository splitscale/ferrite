"use client";

import { use } from "react";
import { DepthContext, ItemContext } from "@/lib/contexts/tree";

export function useTreeItem() {
  return { ...use(ItemContext), depth: use(DepthContext) };
}
