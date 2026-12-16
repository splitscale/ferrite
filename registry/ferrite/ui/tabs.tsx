"use client";

import { Tabs as TabsPrimitive } from "@base-ui-components/react/tabs";
import type { ComponentProps } from "react";
import { cn } from "@/registry/ferrite/lib/utils";

export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex data-[orientation=horizontal]:flex-col gap-2", className)}
      {...props}
    />
  );
}

export function TabsList({ className, children, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "relative flex items-center gap-1 border-border data-[orientation=horizontal]:border-b data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:border-r",
        className,
      )}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className="absolute bg-primary transition-[left,top,width,height] duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] data-[orientation=horizontal]:bottom-0 data-[orientation=horizontal]:left-[var(--active-tab-left)] data-[orientation=horizontal]:h-0.5 data-[orientation=horizontal]:w-[var(--active-tab-width)] data-[orientation=vertical]:right-0 data-[orientation=vertical]:top-[var(--active-tab-top)] data-[orientation=vertical]:h-[var(--active-tab-height)] data-[orientation=vertical]:w-0.5"
      />
    </TabsPrimitive.List>
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Tab>) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex h-[var(--frte-control-height-md)] cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 text-body text-fg-muted outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus data-[selected]:text-primary-text data-[disabled]:cursor-not-allowed data-[disabled]:text-fg-disabled [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Panel>) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 outline-none focus-visible:outline-2 focus-visible:outline-focus", className)}
      {...props}
    />
  );
}
