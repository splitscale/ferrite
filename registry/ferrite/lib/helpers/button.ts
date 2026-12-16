import { Children, isValidElement, type ReactNode } from "react";

export function hasLeadingElement(children: ReactNode): boolean {
  const parts = Children.toArray(children);
  return parts.length > 1 && isValidElement(parts[0]);
}
