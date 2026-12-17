import { WorkspaceNote } from "@/components/shared/workspace";
import type { ActivityEntry } from "@/lib/types/workspace";

export function ActivityLog({ entries }: { entries: readonly ActivityEntry[] }) {
  if (entries.length === 0) return <WorkspaceNote>Nothing submitted yet.</WorkspaceNote>;
  return (
    <ol aria-live="polite" data-slot="activity-log" className="flex flex-col gap-2">
      {entries.map(({ reference, title, target }) => (
        <li key={reference} className="text-body-sm">
          <p className="flex justify-between gap-2">
            <span className="font-medium">{title}</span>
            <span className="font-mono text-2xs text-fg-muted">{reference}</span>
          </p>
          <p className="text-fg-muted">Sent to {target}</p>
        </li>
      ))}
    </ol>
  );
}
