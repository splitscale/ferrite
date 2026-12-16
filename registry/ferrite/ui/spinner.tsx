import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { DOT_GRID, buildSpinnerDots, type SpinnerPattern } from "@/registry/ferrite/lib/helpers/spinner";
import { cn } from "@/registry/ferrite/lib/utils";
import type { Intent } from "@/registry/ferrite/lib/props";

export type { SpinnerPattern };

const CENTER = 25;
const RADIUS = 22;
const STROKE_WIDTH = 5;
const PATH_LENGTH = 100;
const INDETERMINATE_ARC = 25;
const START_ANGLE = -90;
const RING_SIZE = 50;
const DOT_CELL = 10;
const DOT_SIZE = 7.5;
const DOT_INSET = (DOT_CELL - DOT_SIZE) / 2;
const DOT_CYCLE_SECONDS = 1.2;

const HEAD_STROKE: Record<Intent, string> = {
  none: "stroke-fg-muted",
  primary: "stroke-primary",
  success: "stroke-success",
  warning: "stroke-warning",
  danger: "stroke-danger",
};

const DOT_FILL: Record<Intent, string> = {
  none: "fill-fg-muted",
  primary: "fill-primary",
  success: "fill-success",
  warning: "fill-warning",
  danger: "fill-danger",
};

export const spinnerVariants = cva("shrink-0", {
  variants: {
    size: { sm: "size-3.5", default: "size-5", lg: "size-8" },
  },
  defaultVariants: { size: "default" },
});

interface SpinnerShapeProps {
  intent: Intent;
  fraction: number | undefined;
}

function SpinnerRing({ intent, fraction }: SpinnerShapeProps) {
  const arc = fraction === undefined ? INDETERMINATE_ARC : fraction * PATH_LENGTH;
  return (
    <>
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
        transform={fraction === undefined ? undefined : `rotate(${START_ANGLE} ${CENTER} ${CENTER})`}
        className={HEAD_STROKE[intent]}
      />
    </>
  );
}

function SpinnerDots({ intent, fraction, pattern }: SpinnerShapeProps & { pattern: SpinnerPattern }) {
  const litCount = Math.round((fraction ?? 0) * DOT_GRID ** 2);
  return buildSpinnerDots(pattern).map(({ key, row, column, phase }, index) => {
    const isAnimated = fraction === undefined && phase !== null;
    const isLit = fraction !== undefined && index < litCount;
    return (
      <rect
        key={key}
        x={column * DOT_CELL + DOT_INSET}
        y={row * DOT_CELL + DOT_INSET}
        width={DOT_SIZE}
        height={DOT_SIZE}
        className={cn(
          DOT_FILL[intent],
          isLit ? "opacity-100" : "opacity-20",
          isAnimated && "animate-dot-matrix motion-reduce:animate-none motion-reduce:opacity-60",
        )}
        style={isAnimated ? { animationDelay: `${((phase - 1) * DOT_CYCLE_SECONDS).toFixed(3)}s` } : undefined}
      />
    );
  });
}

export type SpinnerProps = Omit<ComponentProps<"svg">, "children"> &
  VariantProps<typeof spinnerVariants> & {
    variant?: "default" | "dot-matrix";
    pattern?: SpinnerPattern;
    intent?: Intent;
    value?: number;
  };

export function Spinner({
  className,
  size,
  variant = "default",
  pattern = "wave",
  intent = "none",
  value,
  ...props
}: SpinnerProps) {
  const isDotMatrix = variant === "dot-matrix";
  const fraction = value === undefined ? undefined : Math.min(1, Math.max(0, value));
  const viewSize = isDotMatrix ? DOT_GRID * DOT_CELL : RING_SIZE;
  return (
    <svg
      data-slot="spinner"
      data-variant={variant}
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={fraction === undefined ? undefined : 0}
      aria-valuemax={fraction === undefined ? undefined : PATH_LENGTH}
      aria-valuenow={fraction === undefined ? undefined : Math.round(fraction * PATH_LENGTH)}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      className={cn(spinnerVariants({ size }), fraction === undefined && !isDotMatrix && "animate-spin", className)}
      {...props}
    >
      {isDotMatrix ? (
        <SpinnerDots intent={intent} fraction={fraction} pattern={pattern} />
      ) : (
        <SpinnerRing intent={intent} fraction={fraction} />
      )}
    </svg>
  );
}
