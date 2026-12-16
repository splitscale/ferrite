import { Slider as SliderPrimitive } from "@base-ui-components/react/slider";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/cn";

const DEFAULT_MIN = 0;
const DEFAULT_MAX = 100;

export const sliderRangeVariants = cva("rounded-full", {
  variants: {
    intent: {
      none: "bg-fg-muted",
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
    },
  },
  defaultVariants: { intent: "primary" },
});

function toThumbCount(value: unknown, defaultValue: unknown) {
  const source = value ?? defaultValue;
  return Array.isArray(source) ? source.length : 1;
}

export function Slider({
  className,
  intent,
  value,
  defaultValue,
  min = DEFAULT_MIN,
  max = DEFAULT_MAX,
  ...props
}: ComponentProps<typeof SliderPrimitive.Root> & VariantProps<typeof sliderRangeVariants>) {
  const thumbCount = toThumbCount(value, defaultValue);
  const thumbIndexes = Array.from({ length: thumbCount }, (_, index) => index);
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue ?? min}
      min={min}
      max={max}
      className={cn(
        "flex w-full touch-none select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-auto",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Control
        data-slot="slider-control"
        className="flex h-5 w-full items-center data-[orientation=vertical]:h-full data-[orientation=vertical]:w-5 data-[orientation=vertical]:flex-col"
      >
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative h-1 w-full rounded-full bg-surface-active data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className={sliderRangeVariants({ intent })}
          />
          {thumbIndexes.map((index) => (
            <SliderPrimitive.Thumb
              key={index}
              data-slot="slider-thumb"
              index={thumbCount > 1 ? index : undefined}
              className="block size-4 rounded-full border border-border-strong bg-surface-raised shadow-sm outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus data-[dragging]:bg-surface-active"
            />
          ))}
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}
