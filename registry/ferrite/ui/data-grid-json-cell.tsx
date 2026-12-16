"use client";

import { prettify } from '@/registry/ferrite/lib/helpers/format';
import { useIsTruncated } from '@/registry/ferrite/hooks/use-is-truncated';

export interface DataGridJsonCellProps {
  value: unknown;
  detectTruncation?: boolean;
}

export function DataGridJsonCell({ value, detectTruncation = true }: DataGridJsonCellProps) {
  const text = prettify(value);
  const { ref, isTruncated } = useIsTruncated(text);
  const showTitle = !detectTruncation || isTruncated;

  return (
    <span
      ref={ref}
      data-slot="data-grid-json-cell"
      title={showTitle ? text : undefined}
      className="block min-w-0 max-w-full truncate whitespace-nowrap font-mono text-2xs text-fg"
    >
      {text}
    </span>
  );
}
