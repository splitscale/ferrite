"use client";

import { use } from "react";
import { SidebarContext } from "@/registry/ferrite/lib/contexts/sidebar";
import type { SidebarContextValue } from "@/registry/ferrite/lib/types/sidebar";

export function useSidebar(): SidebarContextValue {
  const context = use(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within a SidebarProvider.");
  return context;
}
