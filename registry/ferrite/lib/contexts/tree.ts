"use client";

import { createContext } from "react";

export type ItemContextValue = {
  expanded: boolean | undefined;
};

export const ItemContext = createContext<ItemContextValue>({ expanded: undefined });
export const DepthContext = createContext(0);
