import { useIsTruncated } from '@/use-is-truncated';

export interface DataGridJsonCellProps {
  value: unknown;
  detectTruncation?: boolean;
}

const JSON_INDENT = 2;

function prettify(value: unknown) {
  if (value === undefined) return '';
  try {
    return JSON.stringify(value, null, JSON_INDENT) ?? '';
  } catch {
    return String(value);
  }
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
