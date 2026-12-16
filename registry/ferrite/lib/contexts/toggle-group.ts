"use client";

import type { VariantProps } from "class-variance-authority";
import { createContext } from "react";
import type { toggleVariants } from "@/registry/ferrite/ui/toggle";

export type ToggleGroupContextValue = VariantProps<typeof toggleVariants>;

export const ToggleGroupContext = createContext<ToggleGroupContextValue>({});
