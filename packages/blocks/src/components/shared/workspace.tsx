import type { ComponentProps, ReactNode } from "react";
import { Badge, cn } from "@splitscale/ferrite";

export function Workspace({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="workspace"
      className={cn("flex min-h-dvh flex-col bg-surface text-body text-fg lg:h-dvh lg:overflow-hidden", className)}
      {...props}
    />
  );
}

export type WorkspaceHeaderProps = ComponentProps<"header"> & { icon: ReactNode; title: string; description: string };

export function WorkspaceHeader({ icon, title, description, children, className, ...props }: WorkspaceHeaderProps) {
  return (
    <header
      data-slot="workspace-header"
      className={cn(
        "flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-border bg-surface-raised px-3 py-2 [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="text-fg-muted">{icon}</span>
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-body-lg font-medium">
            {title}
            <Badge variant="ghost">Sample data</Badge>
          </h1>
          <p className="text-body-sm text-fg-muted">{description}</p>
        </div>
      </div>
      {children}
    </header>
  );
}

export function WorkspaceFigures({ className, ...props }: ComponentProps<"dl">) {
  return <dl data-slot="workspace-figures" className={cn("flex flex-wrap gap-x-6 gap-y-2", className)} {...props} />;
}

export function WorkspaceBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="workspace-body"
      className={cn("flex min-h-0 flex-1 flex-col max-lg:[&>[data-slot=workspace-map]]:order-first lg:flex-row", className)}
      {...props}
    />
  );
}

export function WorkspaceMap({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="workspace-map" className={cn("relative h-[60dvh] min-w-0 lg:h-auto lg:flex-1", className)} {...props} />;
}

export function WorkspacePanel({ className, ...props }: ComponentProps<"aside">) {
  return (
    <aside
      data-slot="workspace-panel"
      className={cn(
        "flex shrink-0 flex-col divide-y divide-border border-border bg-surface-raised max-lg:border-t lg:w-60 lg:overflow-y-auto lg:first:border-r lg:last:w-80 lg:last:border-l",
        className,
      )}
      {...props}
    />
  );
}

export type WorkspaceSectionProps = Omit<ComponentProps<"section">, "title"> & { title: string; action?: ReactNode };

export function WorkspaceSection({ title, action, children, className, ...props }: WorkspaceSectionProps) {
  return (
    <section data-slot="workspace-section" className={cn("flex flex-col gap-2 p-3", className)} {...props}>
      <div className="flex min-h-6 items-center justify-between gap-2">
        <h2 className="text-body font-medium">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function WorkspaceNote({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="workspace-note" className={cn("text-body-sm text-fg-muted", className)} {...props} />;
}

export function WorkspaceFooter({ className, ...props }: ComponentProps<"footer">) {
  return (
    <footer
      data-slot="workspace-footer"
      className={cn("border-t border-border bg-surface-raised px-3 py-2", className)}
      {...props}
    />
  );
}
