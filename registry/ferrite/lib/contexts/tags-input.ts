"use client";

import { createContext } from "react";

export interface TagsInputContextValue {
  values: readonly string[];
  disabled: boolean;
  separator: RegExp;
  addOnBlur: boolean;
  addOnPaste: boolean;
  add: (items: readonly string[]) => void;
  remove: (index: number) => void;
}

export const TagsInputContext = createContext<TagsInputContextValue | null>(null);
