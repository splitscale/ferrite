import { CircleAlert, CircleCheck, CircleDashed, TriangleAlert, type LucideIcon } from "lucide-react";
import type { FlowStatus } from "@/registry/ferrite/lib/types/flow";

interface StatusMeta {
  readonly label: string;
  readonly intent: "none" | "primary" | "success" | "warning" | "danger";
  readonly icon: LucideIcon | null;
}

export const FLOW_STATUS: Readonly<Record<FlowStatus, StatusMeta>> = {
  idle: { label: "Idle", intent: "none", icon: CircleDashed },
  running: { label: "Running", intent: "primary", icon: null },
  success: { label: "Done", intent: "success", icon: CircleCheck },
  warning: { label: "Warning", intent: "warning", icon: TriangleAlert },
  error: { label: "Failed", intent: "danger", icon: CircleAlert },
};
