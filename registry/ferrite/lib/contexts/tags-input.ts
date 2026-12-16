"use client";

import { createContext, type RefObject } from "react";

export interface TagsInputContextValue {
  values: readonly string[];
  activeIndex: number;
  duplicateIndex: number;
  disabled: boolean;
  separator: RegExp;
  addOnBlur: boolean;
  addOnPaste: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  add: (items: readonly string[]) => void;
  remove: (index: number) => void;
  setActiveIndex: (index: number) => void;
}

export const TagsInputContext = createContext<TagsInputContextValue | null>(null);
