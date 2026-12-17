import type { ComponentProps, ReactNode } from "react";
import { Badge, cn } from "@splitscale/ferrite";

export function Console({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="console" className={cn("flex h-dvh flex-col bg-surface text-body text-fg", className)} {...props} />;
}

export type ConsoleHeaderProps = ComponentProps<"header"> & { icon: ReactNode; title: string };

export function ConsoleHeader({ icon, title, children, className, ...props }: ConsoleHeaderProps) {
  return (
    <header
      data-slot="console-header"
      className={cn("flex h-10 shrink-0 items-center gap-3 border-b border-border bg-surface-raised px-3 [&_svg]:size-4", className)}
      {...props}
    >
      <span className="text-fg-muted">{icon}</span>
      <h1 className="text-body-lg font-medium">{title}</h1>
      <Badge variant="ghost">Sample data</Badge>
      <div className="ml-auto flex items-center gap-4">{children}</div>
    </header>
  );
}

export function ConsoleFigure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p data-slot="console-figure" className="flex items-baseline gap-1.5 text-body-sm">
      <span className="text-fg-muted">{label}</span>
      <span className="font-medium tabular-nums">{children}</span>
    </p>
  );
}

export function ConsoleMap({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="console-map" className={cn("relative min-h-0 flex-1", className)} {...props} />;
}

export function ConsoleTimeline({ className, ...props }: ComponentProps<"footer">) {
  return <footer data-slot="console-timeline" className={cn("shrink-0 border-t border-border bg-surface-raised px-3 py-1", className)} {...props} />;
}
