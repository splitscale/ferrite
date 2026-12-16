"use client";

import { useState, type ChangeEvent, type KeyboardEvent } from "react";
import { PAGE_STEPS } from "@/registry/ferrite/lib/constants/time-picker";
import { focusSibling } from "@/registry/ferrite/lib/helpers/focus";
import { getUnitBounds, startOfDay, stepUnit, typeDigit, writeDisplayAmount } from "@/registry/ferrite/lib/helpers/time";
import type { TimeUnit } from "@/registry/ferrite/lib/types/time";

const SEGMENT_SELECTOR = "[data-time-segment]";
const NEXT_KEYS = new Set(["ArrowRight", ":", ".", " ", "Enter"]);

interface TimeSegmentOptions {
  date: Date | undefined;
  unit: TimeUnit;
  useAmPm: boolean;
  onChange: (next: Date) => void;
}

export function useTimeSegment({ date, unit, useAmPm, onChange }: TimeSegmentOptions) {
  const [draft, setDraft] = useState<string | null>(null);
  const base = date ?? startOfDay();
  const { min, max } = getUnitBounds({ unit, useAmPm });

  const move = (element: HTMLElement, offset: 1 | -1) => focusSibling({ element, selector: SEGMENT_SELECTOR, offset });
  const step = (amount: number) => {
    setDraft(null);
    onChange(stepUnit({ date: base, unit, amount, useAmPm }));
  };
  const write = (amount: number) => onChange(writeDisplayAmount({ date: base, unit, useAmPm, amount }));

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const digit = (event.nativeEvent as InputEvent).data?.replace(/\D/g, "").slice(-1);
    if (!digit) return;
    const typed = typeDigit({ digits: draft ?? "", digit, unit, useAmPm });
    if (typed.amount >= min) write(typed.amount);
    setDraft(typed.isComplete ? null : typed.digits);
    if (typed.isComplete) move(event.target, 1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const element = event.currentTarget;
    const actions: Record<string, () => void> = {
      ArrowUp: () => step(1),
      ArrowDown: () => step(-1),
      PageUp: () => step(PAGE_STEPS[unit]),
      PageDown: () => step(-PAGE_STEPS[unit]),
      Home: () => write(min),
      End: () => write(max),
      ArrowLeft: () => move(element, -1),
      Backspace: () => (draft === "" ? move(element, -1) : setDraft("")),
      Delete: () => setDraft(""),
    };
    const action = NEXT_KEYS.has(event.key) ? () => move(element, 1) : actions[event.key];
    if (!action || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== "Enter") event.preventDefault();
    action();
  };

  return { draft, min, max, handleChange, handleKeyDown, clearDraft: () => setDraft(null) };
}
