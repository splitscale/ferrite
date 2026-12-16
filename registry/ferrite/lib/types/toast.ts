import type * as React from "react";
import type { Intent } from "@/registry/ferrite/lib/props";

export type ToastPosition =
  | "top"
  | "top-left"
  | "top-right"
  | "bottom"
  | "bottom-left"
  | "bottom-right";

export interface ToastData {
  position?: ToastPosition;
}

export interface ToastOptions {
  title?: React.ReactNode;
  description?: React.ReactNode;
  intent?: Intent;
  action?: { label: React.ReactNode; onClick: () => void };
  timeout?: number;
  position?: ToastPosition;
}
