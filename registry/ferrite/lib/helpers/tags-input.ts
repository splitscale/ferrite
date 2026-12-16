export const DEFAULT_SEPARATOR = /[,\n\r]/;
export const NO_TAG = -1;
export const DUPLICATE_FLASH_MS = 900;

interface MergeTagsInput {
  values: readonly string[];
  items: readonly string[];
  allowDuplicates: boolean;
}

interface MergedTags {
  next: string[];
  added: string[];
  duplicateIndex: number;
}

interface NextActiveTagInput {
  key: string;
  activeIndex: number;
  count: number;
}

function findTag({ values, item }: { values: readonly string[]; item: string }): number {
  const wanted = item.toLocaleLowerCase();
  return values.findIndex((value) => value.toLocaleLowerCase() === wanted);
}

export function splitTags({ text, separator }: { text: string; separator: RegExp }): string[] {
  return text
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function splitDraft({ text, separator }: { text: string; separator: RegExp }) {
  const parts = text.split(separator);
  return { complete: parts.slice(0, -1).map((part) => part.trim()).filter(Boolean), rest: parts[parts.length - 1] ?? "" };
}

export function mergeTags({ values, items, allowDuplicates }: MergeTagsInput): MergedTags {
  return items.reduce<MergedTags>(
    (merged, item) => {
      const existing = allowDuplicates ? NO_TAG : findTag({ values: merged.next, item });
      if (existing !== NO_TAG) return { ...merged, duplicateIndex: existing };
      return { ...merged, next: [...merged.next, item], added: [...merged.added, item] };
    },
    { next: [...values], added: [], duplicateIndex: NO_TAG },
  );
}

export function nextActiveTag({ key, activeIndex, count }: NextActiveTagInput): number {
  const last = count - 1;
  if (key === "Home") return 0;
  if (key === "End") return NO_TAG;
  if (key === "ArrowLeft") return activeIndex === NO_TAG ? last : Math.max(0, activeIndex - 1);
  if (key === "ArrowRight") return activeIndex === last ? NO_TAG : activeIndex + 1;
  return activeIndex;
}
