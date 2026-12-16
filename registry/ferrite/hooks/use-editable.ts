"use client";

import { use } from "react";
import { EditableContext } from "@/registry/ferrite/lib/contexts/editable";

export function useEditable() {
  const context = use(EditableContext);
  if (!context) throw new Error("Editable parts must be rendered inside Editable");
  return context;
}
