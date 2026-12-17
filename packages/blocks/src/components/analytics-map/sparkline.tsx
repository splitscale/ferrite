import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";
import { toSparkline } from "@/lib/helpers/sparkline";

const WIDTH = 240;
const HEIGHT = 56;

export type SparklineProps = Omit<ComponentProps<"svg">, "values"> & { values: readonly number[]; label: string };

export function Sparkline({ values, label, className, ...props }: SparklineProps) {
  const { line, area } = toSparkline({ values, width: WIDTH, height: HEIGHT });
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={cn("h-14 w-full overflow-visible", className)}
      {...props}
    >
      <path d={area} className="fill-primary-subtle" />
      <path d={line} className="fill-none stroke-primary stroke-[1.5]" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
