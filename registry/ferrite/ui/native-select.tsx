import { ChevronDown } from "lucide-react";
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";
import { inputVariants } from "@/registry/ferrite/ui/input";

export function NativeSelect({
  className,
  intent,
  size,
  ...props
}: Omit<ComponentProps<"select">, "size"> & VariantProps<typeof inputVariants>) {
  return (
    <div data-slot="native-select-wrapper" className="relative flex w-full items-center">
      <select
        data-slot="native-select"
        className={cn(
          inputVariants({ intent, size }),
          "cursor-pointer appearance-none pr-6 hover:bg-surface-hover [&>option]:bg-surface-overlay [&>option]:text-fg",
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        data-slot="native-select-icon"
        className="pointer-events-none absolute right-1.5 size-3.5 text-fg-muted"
      />
    </div>
  );
}

export function NativeSelectOption(props: ComponentProps<"option">) {
  return <option data-slot="native-select-option" {...props} />;
}

export function NativeSelectOptGroup(props: ComponentProps<"optgroup">) {
  return <optgroup data-slot="native-select-optgroup" {...props} />;
}
