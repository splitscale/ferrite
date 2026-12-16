"use client";

import { createContext } from "react";
import type { SidebarContextValue } from "@/lib/types/sidebar";

export const SidebarContext = createContext<SidebarContextValue | null>(null);
