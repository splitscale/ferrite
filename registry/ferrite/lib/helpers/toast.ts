import { Toast as BaseToast } from "@base-ui/react/toast";
import type { ToastData, ToastOptions, ToastPosition } from "@/registry/ferrite/lib/types/toast";

const DEFAULT_TIMEOUT_MS = 5000;
const NO_AUTO_DISMISS_MS = 0;
export const TOAST_LIMIT = 5;
export const DEFAULT_TOAST_POSITION: ToastPosition = "top";
export const TOAST_POSITIONS: readonly ToastPosition[] = [
  "top",
  "top-left",
  "top-right",
  "bottom",
  "bottom-left",
  "bottom-right",
];

export const toastManager = BaseToast.createToastManager<ToastData>();

export function resolveTimeout({ intent, timeout }: Pick<ToastOptions, "intent" | "timeout">) {
  if (timeout !== undefined) return timeout;
  return intent === "danger" ? NO_AUTO_DISMISS_MS : DEFAULT_TIMEOUT_MS;
}

export function getToastEdge(position: ToastPosition): "top" | "bottom" {
  return position.startsWith("top") ? "top" : "bottom";
}
