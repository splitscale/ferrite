"use client";

import { createContext } from "react";
import type { SidebarContextValue } from "@/registry/ferrite/lib/types/sidebar";

export const SidebarContext = createContext<SidebarContextValue | null>(null);
