interface FocusSiblingInput {
  element: HTMLElement;
  selector: string;
  offset: 1 | -1;
}

export function focusSibling({ element, selector, offset }: FocusSiblingInput): void {
  const group = element.closest('[role="group"]');
  const siblings = [...(group?.querySelectorAll<HTMLElement>(selector) ?? [])];
  siblings[siblings.indexOf(element) + offset]?.focus();
}
