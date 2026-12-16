"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/registry/ferrite/ui/dialog";
import { Kbd, KbdGroup } from "@/registry/ferrite/ui/kbd";
import { useIsMac } from "@/registry/ferrite/hooks/use-is-mac";
import { useHotkeysContext } from "@/registry/ferrite/hooks/use-hotkeys-context";
import { HotkeysContext } from "@/registry/ferrite/lib/contexts/hotkeys";
import {
  DEFAULT_DIALOG_COMBO,
  DIALOG_TITLE,
  formatKeyLabel,
  groupHotkeys,
  isEditableTarget,
  matchesCombo,
  splitCombo,
} from "@/registry/ferrite/lib/helpers/hotkeys";
import type { HotkeyConfig } from "@/registry/ferrite/lib/types/hotkeys";

export type { HotkeyConfig, HotkeyEvent } from "@/registry/ferrite/lib/types/hotkeys";

function HotkeysProvider({ children }: { children?: ReactNode }) {
  const [registry, setRegistry] = useState<ReadonlyMap<symbol, ReadonlyArray<HotkeyConfig>>>(
    new Map(),
  );

  const register = useCallback((id: symbol, hotkeys: ReadonlyArray<HotkeyConfig>) => {
    setRegistry((current) => new Map(current).set(id, hotkeys));
  }, []);

  const unregister = useCallback((id: symbol) => {
    setRegistry((current) => new Map([...current].filter(([key]) => key !== id)));
  }, []);

  const value = useMemo(
    () => ({ hotkeys: [...registry.values()].flat(), register, unregister }),
    [registry, register, unregister],
  );

  return <HotkeysContext.Provider value={value}>{children}</HotkeysContext.Provider>;
}

function HotkeyCombo({ combo }: { combo: string }) {
  const isMac = useIsMac();
  return (
    <KbdGroup>
      {splitCombo(combo).map((part) => (
        <Kbd key={part}>{formatKeyLabel({ part, isMac })}</Kbd>
      ))}
    </KbdGroup>
  );
}

function HotkeysDialog({
  open,
  onOpenChange,
  combo = DEFAULT_DIALOG_COMBO,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  combo?: string;
}) {
  const context = useHotkeysContext();
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) || !matchesCombo({ combo, event })) return;
      setOpen(!isOpen);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [combo, isOpen, setOpen]);

  const groups = [...groupHotkeys(context?.hotkeys ?? [])];

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>{DIALOG_TITLE}</DialogTitle>
        </DialogHeader>
        <div className="flex min-h-0 flex-col gap-4 overflow-auto p-3">
          {groups.map(([name, items]) => (
            <section key={name} className="flex flex-col gap-1">
              <h3 className="text-2xs font-medium uppercase text-fg-muted">{name}</h3>
              {items.map((item) => (
                <div
                  key={`${item.combo}-${item.label}`}
                  className="flex items-center justify-between gap-4 text-body"
                >
                  <span>{item.label}</span>
                  <HotkeyCombo combo={item.combo} />
                </div>
              ))}
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { HotkeyCombo, HotkeysProvider, HotkeysDialog };
