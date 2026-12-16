"use client";

import { ChevronRight } from "lucide-react";
import { useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { useTreeItem } from "@/registry/ferrite/hooks/use-tree-item";
import { DepthContext, ItemContext } from "@/registry/ferrite/lib/contexts/tree";
import { BASE_PADDING_PX, findTarget, handleHorizontal, INDENT_PX, listItems } from "@/registry/ferrite/lib/helpers/tree";
import { cn } from "@/registry/ferrite/lib/utils";

export function Tree({ className, onKeyDown, onFocus, onBlur, ...props }: ComponentProps<"ul">) {
  const [hasFocus, setHasFocus] = useState(false);

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event);
    const current = (event.target as HTMLElement).closest<HTMLElement>("[role=treeitem]");
    if (!current) return;
    const { key } = event;
    if (key === "ArrowRight" || key === "ArrowLeft") {
      event.preventDefault();
      handleHorizontal(key, current, event.currentTarget);
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      current.click();
      return;
    }
    const target = findTarget(key, event.currentTarget, current);
    if (target || key === "Home" || key === "End") event.preventDefault();
    target?.focus();
  };

  return (
    <ul
      data-slot="tree"
      role="tree"
      tabIndex={hasFocus ? -1 : 0}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        onFocus?.(event);
        setHasFocus(true);
        if (event.target === event.currentTarget) listItems(event.currentTarget)[0]?.focus();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
      }}
      className={cn("flex flex-col text-body text-fg outline-none", className)}
      {...props}
    />
  );
}

export type TreeItemProps = ComponentProps<"li"> & {
  expanded?: boolean;
};

export function TreeItem({ expanded, className, ...props }: TreeItemProps) {
  return (
    <ItemContext value={{ expanded }}>
      <li data-slot="tree-item" role="none" className={cn("list-none", className)} {...props} />
    </ItemContext>
  );
}

export type TreeItemLabelProps = ComponentProps<"div"> & {
  selected?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  secondaryLabel?: ReactNode;
  onExpandedChange?: (expanded: boolean) => void;
};

export function TreeItemLabel({
  className,
  children,
  selected = false,
  disabled = false,
  icon,
  secondaryLabel,
  onExpandedChange,
  style,
  ...props
}: TreeItemLabelProps) {
  const { expanded, depth } = useTreeItem();
  const hasCaret = expanded !== undefined;
  return (
    <div
      data-slot="tree-item-label"
      role="treeitem"
      tabIndex={-1}
      aria-level={depth + 1}
      aria-expanded={expanded}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      data-selected={selected ? "" : undefined}
      style={{ paddingLeft: BASE_PADDING_PX + depth * INDENT_PX, ...style }}
      className={cn(
        "flex h-[var(--frte-control-height-md)] cursor-pointer select-none items-center gap-1 pr-2 outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus data-[selected]:bg-surface-selected aria-disabled:pointer-events-none aria-disabled:text-fg-disabled",
        className,
      )}
      {...props}
    >
      <span
        data-slot="tree-item-toggle"
        aria-hidden="true"
        onClick={(event) => {
          event.stopPropagation();
          onExpandedChange?.(!expanded);
        }}
        className={cn(
          "inline-flex size-4 shrink-0 items-center justify-center text-fg-muted",
          hasCaret ? "cursor-pointer" : "invisible",
        )}
      >
        <ChevronRight
          className={cn(
            "size-3.5 transition-transform duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)]",
            expanded && "rotate-90",
          )}
        />
      </span>
      {icon ? <span className="inline-flex shrink-0 items-center text-fg-muted [&>svg]:size-3.5">{icon}</span> : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {secondaryLabel ? <span className="shrink-0 text-body-sm text-fg-muted">{secondaryLabel}</span> : null}
    </div>
  );
}

export function TreeGroup({ className, ...props }: ComponentProps<"ul">) {
  const { expanded, depth } = useTreeItem();
  if (expanded === false) return null;
  return (
    <DepthContext value={depth + 1}>
      <ul data-slot="tree-group" role="group" className={cn("flex flex-col", className)} {...props} />
    </DepthContext>
  );
}
