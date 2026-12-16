"use client";

import { useIsTruncated } from '@/registry/ferrite/hooks/use-is-truncated';
import { toText } from '@/registry/ferrite/lib/helpers/format';

export interface DataGridTruncatedCellProps {
  value: unknown;
  detectTruncation?: boolean;
  className?: string;
}

export function DataGridTruncatedCell({
  value,
  detectTruncation = true,
  className = '',
}: DataGridTruncatedCellProps) {
  const text = toText(value);
  const { ref, isTruncated } = useIsTruncated(text);
  const showTitle = !detectTruncation || isTruncated;

  return (
    <span
      ref={ref}
      data-slot="data-grid-truncated-cell"
      title={showTitle ? text : undefined}
      className={`block min-w-0 max-w-full truncate whitespace-nowrap ${className}`}
    >
      {text}
    </span>
  );
}
