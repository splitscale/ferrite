export const INDENT_PX = 16;
export const BASE_PADDING_PX = 4;
const ITEM_SELECTOR = "[role=treeitem]:not([aria-disabled=true])";
const TOGGLE_SELECTOR = "[data-slot=tree-item-toggle]";

export function listItems(tree: HTMLElement) {
  return Array.from(tree.querySelectorAll<HTMLElement>(ITEM_SELECTOR));
}

export function findParentItem(item: HTMLElement) {
  return item.closest("[role=group]")?.parentElement?.querySelector<HTMLElement>(":scope > [role=treeitem]") ?? null;
}

export function findTarget(key: string, tree: HTMLElement, current: HTMLElement) {
  const items = listItems(tree);
  const index = items.indexOf(current);
  if (key === "ArrowDown") return items[index + 1];
  if (key === "ArrowUp") return items[index - 1];
  if (key === "Home") return items[0];
  if (key === "End") return items[items.length - 1];
  return undefined;
}

export function handleHorizontal(key: string, current: HTMLElement, tree: HTMLElement) {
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
