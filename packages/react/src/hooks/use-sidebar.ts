"use client";

import { use } from "react";
import { SidebarContext } from "@/lib/contexts/sidebar";
import type { SidebarContextValue } from "@/lib/types/sidebar";

export function useSidebar(): SidebarContextValue {
  const context = use(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}
