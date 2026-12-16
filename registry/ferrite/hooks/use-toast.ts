"use client";

import { resolveTimeout, toastManager } from "@/registry/ferrite/lib/helpers/toast";
import type { ToastOptions } from "@/registry/ferrite/lib/types/toast";

export function useToast() {
  return {
    toast: ({ title, description, intent = "none", action, timeout, position }: ToastOptions) =>
      toastManager.add({
        title,
        description,
        type: intent,
        data: { position },
        timeout: resolveTimeout({ intent, timeout }),
        priority: intent === "danger" ? "high" : "low",
        actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
      }),
    dismiss: (id: string) => toastManager.close(id),
  };
}
