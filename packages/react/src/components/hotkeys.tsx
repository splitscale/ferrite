import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/dialog";
import { Kbd, KbdGroup } from "@/components/kbd";

const COMBO_SEPARATOR = "+";
const DEFAULT_DIALOG_COMBO = "?";
const DEFAULT_GROUP = "General";
const DIALOG_TITLE = "Keyboard shortcuts";
const INPUT_TAGS: ReadonlySet<string> = new Set(["INPUT", "TEXTAREA", "SELECT"]);
const KEY_ALIASES: Readonly<Record<string, string>> = {
  esc: "escape",
  space: " ",
  plus: "+",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  del: "delete",
  return: "enter",
};
const MAC_LABELS: Readonly<Record<string, string>> = {
  mod: "⌘",
  meta: "⌘",
  ctrl: "⌃",
  alt: "⌥",
  shift: "⇧",
};
const PC_LABELS: Readonly<Record<string, string>> = {
  mod: "Ctrl",
  meta: "Meta",
  ctrl: "Ctrl",
  alt: "Alt",
  shift: "Shift",
};
const MODIFIER_NAMES: ReadonlySet<string> = new Set(["mod", "meta", "ctrl", "alt", "shift"]);

export type HotkeyEvent = KeyboardEvent | ReactKeyboardEvent;

export interface HotkeyConfig {
  combo: string;
  label: string;
  global?: boolean;
  group?: string;
  onKeyDown?: (event: HotkeyEvent) => void;
  onKeyUp?: (event: HotkeyEvent) => void;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  allowInInput?: boolean;
}

export interface ParsedCombo {
  key: string;
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
  alt: boolean;
}

function isMacPlatform() {
  return typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform);
}

function normalizeKey(raw: string) {
  const lower = raw.toLowerCase();
  return KEY_ALIASES[lower] ?? lower;
}

export function parseCombo(combo: string): ParsedCombo {
  const parts = combo
    .split(COMBO_SEPARATOR)
    .map((part) => part.trim().toLowerCase())
    .filter((part) => part.length > 0);
  const key = combo.endsWith(COMBO_SEPARATOR) ? COMBO_SEPARATOR : normalizeKey(parts.at(-1) ?? "");
  const modifiers = new Set(parts.slice(0, -1));
  return {
    key,
    mod: modifiers.has("mod"),
    ctrl: modifiers.has("ctrl"),
    meta: modifiers.has("meta"),
    shift: modifiers.has("shift"),
    alt: modifiers.has("alt"),
  };
}

function isSymbolKey(key: string) {
  return key.length === 1 && !/[a-z0-9]/.test(key);
}

function matchesKey({ parsed, event }: { parsed: ParsedCombo; event: HotkeyEvent }) {
  if (event.key.toLowerCase() === parsed.key) return true;
  return event.code.toLowerCase() === `key${parsed.key}` || event.code === `Digit${parsed.key}`;
}

function matchesModifiers({ parsed, event }: { parsed: ParsedCombo; event: HotkeyEvent }) {
  const mac = isMacPlatform();
  const wantMeta = parsed.meta || (parsed.mod && mac);
  const wantCtrl = parsed.ctrl || (parsed.mod && !mac);
  const shiftMatches =
    parsed.shift === event.shiftKey || (isSymbolKey(parsed.key) && !parsed.shift);
  return (
    wantMeta === event.metaKey &&
    wantCtrl === event.ctrlKey &&
    parsed.alt === event.altKey &&
    shiftMatches
  );
}

export function matchesCombo({ combo, event }: { combo: string; event: HotkeyEvent }) {
  const parsed = parseCombo(combo);
  return matchesKey({ parsed, event }) && matchesModifiers({ parsed, event });
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return INPUT_TAGS.has(target.tagName) || target.isContentEditable;
}

function shouldSkipEvent({ hotkey, event }: { hotkey: HotkeyConfig; event: HotkeyEvent }) {
  return !hotkey.allowInInput && isEditableTarget(event.target);
}

function dispatchHotkeys({
  hotkeys,
  event,
  phase,
}: {
  hotkeys: ReadonlyArray<HotkeyConfig>;
  event: HotkeyEvent;
  phase: "down" | "up";
}) {
  hotkeys
    .filter((hotkey) => matchesCombo({ combo: hotkey.combo, event }))
    .filter((hotkey) => !shouldSkipEvent({ hotkey, event }))
    .forEach((hotkey) => {
      if (hotkey.preventDefault) event.preventDefault();
      if (hotkey.stopPropagation) event.stopPropagation();
      const handler = phase === "down" ? hotkey.onKeyDown : hotkey.onKeyUp;
      handler?.(event);
    });
}

interface HotkeysContextValue {
  hotkeys: ReadonlyArray<HotkeyConfig>;
  register: (id: symbol, hotkeys: ReadonlyArray<HotkeyConfig>) => void;
  unregister: (id: symbol) => void;
}

const HotkeysContext = createContext<HotkeysContextValue | null>(null);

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

function useHotkeys(hotkeys: ReadonlyArray<HotkeyConfig>) {
  const context = useContext(HotkeysContext);
  const latest = useRef(hotkeys);
  const idRef = useRef(Symbol("hotkeys"));
  latest.current = hotkeys;

  const signature = hotkeys
    .map((hotkey) => `${hotkey.combo}|${hotkey.label}|${hotkey.group ?? ""}`)
    .join(";");
  const register = context?.register;
  const unregister = context?.unregister;

  useEffect(() => {
    const id = idRef.current;
    register?.(id, latest.current);
    return () => unregister?.(id);
  }, [register, unregister, signature]);

  useEffect(() => {
    const dispatchGlobal = (phase: "down" | "up") => (event: KeyboardEvent) =>
      dispatchHotkeys({
        hotkeys: latest.current.filter((hotkey) => hotkey.global),
        event,
        phase,
      });
    const onDown = dispatchGlobal("down");
    const onUp = dispatchGlobal("up");
    document.addEventListener("keydown", onDown);
    document.addEventListener("keyup", onUp);
    return () => {
      document.removeEventListener("keydown", onDown);
      document.removeEventListener("keyup", onUp);
    };
  }, []);

  const handleKeyDown = useCallback(
    (event: HotkeyEvent) =>
      dispatchHotkeys({
        hotkeys: latest.current.filter((hotkey) => !hotkey.global),
        event,
        phase: "down",
      }),
    [],
  );

  const handleKeyUp = useCallback(
    (event: HotkeyEvent) =>
      dispatchHotkeys({
        hotkeys: latest.current.filter((hotkey) => !hotkey.global),
        event,
        phase: "up",
      }),
    [],
  );

  return { handleKeyDown, handleKeyUp };
}

function formatKeyLabel(part: string) {
  const lower = part.toLowerCase();
  if (MODIFIER_NAMES.has(lower)) return (isMacPlatform() ? MAC_LABELS : PC_LABELS)[lower];
  const key = normalizeKey(part);
  return key.length === 1 ? key.toUpperCase() : part;
}

function splitCombo(combo: string) {
  if (!combo.endsWith(COMBO_SEPARATOR)) return combo.split(COMBO_SEPARATOR);
  return [...combo.slice(0, -1).split(COMBO_SEPARATOR).filter(Boolean), COMBO_SEPARATOR];
}

function HotkeyCombo({ combo }: { combo: string }) {
  return (
    <KbdGroup>
      {splitCombo(combo).map((part) => (
        <Kbd key={part}>{formatKeyLabel(part)}</Kbd>
      ))}
    </KbdGroup>
  );
}

function groupHotkeys(hotkeys: ReadonlyArray<HotkeyConfig>) {
  return hotkeys.reduce<ReadonlyMap<string, ReadonlyArray<HotkeyConfig>>>((groups, hotkey) => {
    const name = hotkey.group ?? DEFAULT_GROUP;
    return new Map(groups).set(name, [...(groups.get(name) ?? []), hotkey]);
  }, new Map());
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
  const context = useContext(HotkeysContext);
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

export { HotkeysProvider, useHotkeys, HotkeysDialog };
