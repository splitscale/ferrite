"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useIsMobile } from "@/registry/ferrite/hooks/use-mobile";
import { SIDEBAR_KEYBOARD_SHORTCUT } from "@/registry/ferrite/lib/constants/sidebar";
import { writeSidebarCookie } from "@/registry/ferrite/lib/helpers/sidebar";
import type { SidebarContextValue } from "@/registry/ferrite/lib/types/sidebar";

type SidebarStateOptions = {
  defaultOpen: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  contained: boolean;
};

export function useSidebarState({ defaultOpen, open: openProp, onOpenChange, contained }: SidebarStateOptions) {
  const viewportIsMobile = useIsMobile();
  const isMobile = viewportIsMobile && !contained;
  const [openMobile, setOpenMobile] = useState(false);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;

  const setOpen = useCallback(
    (value: boolean) => {
      if (onOpenChange) onOpenChange(value);
      else setUncontrolledOpen(value);
      if (!contained) writeSidebarCookie(value);
    },
    [onOpenChange, contained],
  );

  const toggleSidebar = useCallback(() => {
    if (isMobile) setOpenMobile((current) => !current);
    else setOpen(!open);
  }, [isMobile, open, setOpen]);

  useEffect(() => {
    if (contained) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== SIDEBAR_KEYBOARD_SHORTCUT || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      toggleSidebar();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [contained, toggleSidebar]);

  return useMemo<SidebarContextValue>(
    () => ({
      state: open ? "expanded" : "collapsed",
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      contained,
      toggleSidebar,
    }),
    [open, setOpen, isMobile, openMobile, contained, toggleSidebar],
  );
}
