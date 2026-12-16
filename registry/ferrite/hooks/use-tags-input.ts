"use client";

import { use } from "react";
import { TagsInputContext } from "@/registry/ferrite/lib/contexts/tags-input";

export function useTagsInput() {
  const context = use(TagsInputContext);
  if (!context) throw new Error("TagsInput parts must be rendered inside TagsInput");
  return context;
}
