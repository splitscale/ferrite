import { Toast as BaseToast } from "@base-ui-components/react/toast";
import type { ToastOptions } from "@/registry/ferrite/lib/types/toast";

const DEFAULT_TIMEOUT_MS = 5000;
const NO_AUTO_DISMISS_MS = 0;
export const TOAST_LIMIT = 5;

export const toastManager = BaseToast.createToastManager();

export function resolveTimeout({ intent, timeout }: Pick<ToastOptions, "intent" | "timeout">) {
  if (timeout !== undefined) return timeout;
  return intent === "danger" ? NO_AUTO_DISMISS_MS : DEFAULT_TIMEOUT_MS;
}
