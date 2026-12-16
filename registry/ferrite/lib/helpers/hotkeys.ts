import type { HotkeyConfig, HotkeyEvent, ParsedCombo } from "@/registry/ferrite/lib/types/hotkeys";

export const COMBO_SEPARATOR = "+";
export const DEFAULT_DIALOG_COMBO = "?";
export const DEFAULT_GROUP = "General";
export const DIALOG_TITLE = "Keyboard shortcuts";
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


export function isMacPlatform() {
  return typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform);
}

export function normalizeKey(raw: string) {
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

export function isSymbolKey(key: string) {
  return key.length === 1 && !/[a-z0-9]/.test(key);
}

export function matchesKey({ parsed, event }: { parsed: ParsedCombo; event: HotkeyEvent }) {
  if (event.key.toLowerCase() === parsed.key) return true;
  return event.code.toLowerCase() === `key${parsed.key}` || event.code === `Digit${parsed.key}`;
}

export function matchesModifiers({ parsed, event }: { parsed: ParsedCombo; event: HotkeyEvent }) {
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

export function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return INPUT_TAGS.has(target.tagName) || target.isContentEditable;
}

export function shouldSkipEvent({ hotkey, event }: { hotkey: HotkeyConfig; event: HotkeyEvent }) {
  return !hotkey.allowInInput && isEditableTarget(event.target);
}

export function dispatchHotkeys({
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

export function formatKeyLabel({ part, isMac }: { part: string; isMac: boolean }) {
  const lower = part.toLowerCase();
  if (MODIFIER_NAMES.has(lower)) return (isMac ? MAC_LABELS : PC_LABELS)[lower];
  const key = normalizeKey(part);
  return key.length === 1 ? key.toUpperCase() : part;
}

export function splitCombo(combo: string) {
  if (!combo.endsWith(COMBO_SEPARATOR)) return combo.split(COMBO_SEPARATOR);
  return [...combo.slice(0, -1).split(COMBO_SEPARATOR).filter(Boolean), COMBO_SEPARATOR];
}

export function groupHotkeys(hotkeys: ReadonlyArray<HotkeyConfig>) {
  return hotkeys.reduce<ReadonlyMap<string, ReadonlyArray<HotkeyConfig>>>((groups, hotkey) => {
    const name = hotkey.group ?? DEFAULT_GROUP;
    return new Map(groups).set(name, [...(groups.get(name) ?? []), hotkey]);
  }, new Map());
}
