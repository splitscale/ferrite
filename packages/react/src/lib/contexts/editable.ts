"use client";

import { createContext } from "react";

export interface EditableContextValue {
  value: string;
  editing: boolean;
  placeholder: string;
  disabled: boolean;
  start: () => void;
  commit: () => void;
  cancel: () => void;
  setDraft: (draft: string) => void;
}

export const EditableContext = createContext<EditableContextValue | null>(null);
