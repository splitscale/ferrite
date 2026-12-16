import { useIsTruncated } from './use-is-truncated';

export interface DataGridTruncatedCellProps {
  value: unknown;
  detectTruncation?: boolean;
  className?: string;
}

function toText(value: unknown) {
  return value === undefined || value === null ? '' : String(value);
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
