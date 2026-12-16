import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import type { Intent } from "@/registry/ferrite/lib/props";

const CENTER = 25;
const RADIUS = 22;
const STROKE_WIDTH = 5;
const PATH_LENGTH = 100;
const INDETERMINATE_ARC = 25;
const START_ANGLE = -90;

const HEAD_STROKE: Record<Intent, string> = {
  none: "stroke-fg-muted",
  primary: "stroke-primary",
  success: "stroke-success",
  warning: "stroke-warning",
  danger: "stroke-danger",
};

export const spinnerVariants = cva("shrink-0", {
  variants: {
    size: { sm: "size-3.5", default: "size-5", lg: "size-8" },
  },
  defaultVariants: { size: "default" },
});

export type SpinnerProps = Omit<ComponentProps<"svg">, "children"> &
  VariantProps<typeof spinnerVariants> & {
    intent?: Intent;
    value?: number;
  };

export function Spinner({ className, size, intent = "none", value, ...props }: SpinnerProps) {
  const determinate = value !== undefined;
  const fraction = determinate ? Math.min(1, Math.max(0, value)) : 0;
  const arc = determinate ? fraction * PATH_LENGTH : INDETERMINATE_ARC;
  return (
    <svg
      data-slot="spinner"
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={determinate ? 0 : undefined}
      aria-valuemax={determinate ? PATH_LENGTH : undefined}
      aria-valuenow={determinate ? Math.round(fraction * PATH_LENGTH) : undefined}
      viewBox="0 0 50 50"
      className={cn(spinnerVariants({ size }), !determinate && "animate-spin", className)}
      {...props}
    >
      <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" strokeWidth={STROKE_WIDTH} className="stroke-border-strong" />
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        pathLength={PATH_LENGTH}
        strokeDasharray={`${arc} ${PATH_LENGTH}`}
        transform={determinate ? `rotate(${START_ANGLE} ${CENTER} ${CENTER})` : undefined}
        className={HEAD_STROKE[intent]}
      />
    </svg>
  );
}
