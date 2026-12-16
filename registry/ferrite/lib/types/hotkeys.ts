import type { KeyboardEvent as ReactKeyboardEvent } from "react";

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
