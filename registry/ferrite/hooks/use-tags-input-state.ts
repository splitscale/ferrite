"use client";

import { useEffect, useRef, useState } from "react";
import type { TagsInputContextValue } from "@/registry/ferrite/lib/contexts/tags-input";
import { DUPLICATE_FLASH_MS, NO_TAG, mergeTags } from "@/registry/ferrite/lib/helpers/tags-input";

interface TagsInputStateOptions
  extends Pick<TagsInputContextValue, "disabled" | "separator" | "addOnBlur" | "addOnPaste"> {
  values?: readonly string[];
  defaultValues: readonly string[];
  onValuesChange?: (values: string[]) => void;
  allowDuplicates: boolean;
}

export function useTagsInputState({
  values,
  defaultValues,
  onValuesChange,
  allowDuplicates,
  ...options
}: TagsInputStateOptions): { context: TagsInputContextValue; announcement: string } {
  const [inner, setInner] = useState<readonly string[]>(defaultValues);
  const [activeIndex, setActiveIndex] = useState(NO_TAG);
  const [duplicateIndex, setDuplicateIndex] = useState(NO_TAG);
  const [announcement, setAnnouncement] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const current = values ?? inner;

  useEffect(() => {
    if (duplicateIndex === NO_TAG) return;
    const timer = setTimeout(() => setDuplicateIndex(NO_TAG), DUPLICATE_FLASH_MS);
    return () => clearTimeout(timer);
  }, [duplicateIndex]);

  const update = (next: string[]) => {
    setInner(next);
    onValuesChange?.(next);
  };

  const add = (items: readonly string[]) => {
    const merged = mergeTags({ values: current, items, allowDuplicates });
    setDuplicateIndex(merged.duplicateIndex);
    if (merged.added.length > 0) {
      update(merged.next);
      setAnnouncement(`Added ${merged.added.join(", ")}.`);
    } else if (merged.duplicateIndex !== NO_TAG) {
      setAnnouncement(`${current[merged.duplicateIndex]} is already added.`);
    }
  };

  const remove = (index: number) => {
    update(current.filter((_, position) => position !== index));
    setDuplicateIndex(NO_TAG);
    setActiveIndex(NO_TAG);
    setAnnouncement(`Removed ${current[index]}.`);
    inputRef.current?.focus();
  };

  const activate = (index: number) => {
    setActiveIndex(index);
    if (index !== NO_TAG) setAnnouncement(`${current[index]} selected. Press Backspace to remove it.`);
  };

  return {
    context: { ...options, values: current, activeIndex, duplicateIndex, inputRef, add, remove, setActiveIndex: activate },
    announcement,
  };
}
