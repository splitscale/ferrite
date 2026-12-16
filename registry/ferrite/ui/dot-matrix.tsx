import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { DOT_MATRIX_SIZE, buildDotMatrix, type DotMatrixPattern } from "@/registry/ferrite/lib/helpers/dot-matrix";
import { cn } from "@/registry/ferrite/lib/utils";

export type { DotMatrixPattern };

const CYCLE_SECONDS = 1.2;
const CELL = 10;
const DOT_RADIUS = 3.5;

export const dotMatrixVariants = cva("shrink-0 fill-current", {
  variants: {
    size: { sm: "size-4", default: "size-6", lg: "size-10" },
    intent: {
      none: "text-fg",
      primary: "text-primary",
      success: "text-success",
      warning: "text-warning",
      danger: "text-danger",
    },
  },
  defaultVariants: { size: "default", intent: "none" },
});

export type DotMatrixProps = Omit<ComponentProps<"svg">, "children"> &
  VariantProps<typeof dotMatrixVariants> & {
    pattern?: DotMatrixPattern;
  };

export function DotMatrix({ className, size, intent, pattern = "wave", ...props }: DotMatrixProps) {
  return (
    <svg
      data-slot="dot-matrix"
      data-pattern={pattern}
      role="progressbar"
      aria-label="Loading"
      viewBox={`0 0 ${DOT_MATRIX_SIZE * CELL} ${DOT_MATRIX_SIZE * CELL}`}
      className={cn(dotMatrixVariants({ size, intent }), className)}
      {...props}
    >
      {buildDotMatrix(pattern).map(({ key, row, column, phase }) => (
        <circle
          key={key}
          cx={(column + 0.5) * CELL}
          cy={(row + 0.5) * CELL}
          r={DOT_RADIUS}
          className={cn("opacity-15", phase !== null && "animate-dot-matrix motion-reduce:animate-none motion-reduce:opacity-60")}
          style={phase === null ? undefined : { animationDelay: `${((phase - 1) * CYCLE_SECONDS).toFixed(3)}s` }}
        />
      ))}
    </svg>
  );
}
