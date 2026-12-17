import type { ComponentProps, ReactNode } from "react";
import { cn } from "@splitscale/ferrite";

export type ObjectRowProps = Omit<ComponentProps<"button">, "title"> & {
  icon?: ReactNode;
  title: ReactNode;
  detail?: ReactNode;
  trailing?: ReactNode;
  selected?: boolean;
};

export function ObjectRow({ icon, title, detail, trailing, selected = false, className, ...props }: ObjectRowProps) {
  return (
    <button
      type="button"
      data-slot="object-row"
      aria-pressed={selected}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-left outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-50 aria-pressed:bg-surface-selected",
        className,
      )}
      {...props}
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body">{title}</span>
        {detail ? <span className="block truncate text-body-sm text-fg-muted">{detail}</span> : null}
      </span>
      {trailing ? <span className="shrink-0 text-right text-body-sm tabular-nums">{trailing}</span> : null}
    </button>
  );
}
