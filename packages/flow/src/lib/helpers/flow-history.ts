import { EDITABLE_TAGS, REDO_KEY, UNDO_KEY } from "@/lib/constants/flow";
import type { FlowHistoryAction } from "@/lib/types/flow";

function isEditableTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || EDITABLE_TAGS.includes(target.tagName));
}

export function getHistoryAction(event: KeyboardEvent): FlowHistoryAction | null {
  if (!(event.metaKey || event.ctrlKey) || isEditableTarget(event.target)) return null;
  const key = event.key.toLowerCase();
  if (key === REDO_KEY) return "redo";
  if (key === UNDO_KEY) return event.shiftKey ? "redo" : "undo";
  return null;
}
