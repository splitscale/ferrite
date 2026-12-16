import { ChevronRight } from "lucide-react";
import { createContext, use, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/registry/ferrite/lib/cn";

const INDENT_PX = 16;
const BASE_PADDING_PX = 4;
const ITEM_SELECTOR = "[role=treeitem]:not([aria-disabled=true])";
const TOGGLE_SELECTOR = "[data-slot=tree-item-toggle]";

type ItemContextValue = {
  expanded: boolean | undefined;
};

const ItemContext = createContext<ItemContextValue>({ expanded: undefined });
const DepthContext = createContext(0);

function listItems(tree: HTMLElement) {
  return Array.from(tree.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
}

function findParentItem(item: HTMLElement) {
  return item.closest("[role=group]")?.parentElement?.querySelector<HTMLElement>(":scope > [role=treeitem]") ?? null;
}

function findTarget(key: string, tree: HTMLElement, current: HTMLElement) {
  const items = listItems(tree);
  const index = items.indexOf(current);
  if (key === "ArrowDown") return items[index + 1];
  if (key === "ArrowUp") return items[index - 1];
  if (key === "Home") return items[0];
  if (key === "End") return items[items.length - 1];
  return undefined;
}

function handleHorizontal(key: string, current: HTMLElement, tree: HTMLElement) {
  const expanded = current.getAttribute("aria-expanded");
  const toggle = current.querySelector<HTMLElement>(TOGGLE_SELECTOR);
  if (key === "ArrowRight") {
    if (expanded === "false") toggle?.click();
    else if (expanded === "true") findTarget("ArrowDown", tree, current)?.focus();
    return;
  }
  if (expanded === "true") toggle?.click();
  else findParentItem(current)?.focus();
}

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
  const { expanded } = use(ItemContext);
  const depth = use(DepthContext);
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
  const { expanded } = use(ItemContext);
  const depth = use(DepthContext);
  if (expanded === false) return null;
  return (
    <DepthContext value={depth + 1}>
      <ul data-slot="tree-group" role="group" className={cn("flex flex-col", className)} {...props} />
    </DepthContext>
  );
}
