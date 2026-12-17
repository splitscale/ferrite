import { Badge } from "@splitscale/ferrite";
import { MapProperty, MapPropertyList } from "@splitscale/ferrite-map";
import { ActionForm } from "@/components/shared/action-form";
import { ActivityLog } from "@/components/shared/activity-log";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { StatusDot } from "@/components/shared/status-dot";
import { WorkspaceNote, WorkspacePanel, WorkspaceSection } from "@/components/shared/workspace";
import { CELL_SITES, SEVERITY_INTENT } from "@/lib/constants/telecom-dispatch";
import { formatMinutes, getAssignChecks, getSlaLeft } from "@/lib/helpers/telecom-dispatch";
import type { DispatchJob, TechnicianMatch } from "@/lib/types/telecom-dispatch";
import type { ActivityEntry } from "@/lib/types/workspace";

export type AssignPanelProps = {
  job: DispatchJob;
  matches: readonly TechnicianMatch[];
  match: TechnicianMatch | undefined;
  isAssigned: boolean;
  entries: readonly ActivityEntry[];
  onSelectTechnician: (id: string) => void;
  onAssign: (match: TechnicianMatch) => void;
};

export function AssignPanel({ job, matches, match, isAssigned, entries, onSelectTechnician, onAssign }: AssignPanelProps) {
  const customers = CELL_SITES.filter(({ id }) => job.siteIds.includes(id)).reduce((total, site) => total + site.customers, 0);

  return (
    <WorkspacePanel aria-label="Selection">
      <WorkspaceSection
        title={job.title}
        action={
          <Badge intent={SEVERITY_INTENT[job.severity]} variant="outline">
            {job.severity}
          </Badge>
        }
      >
        <MapPropertyList>
          <MapProperty label="Incident">{job.id}</MapProperty>
          <MapProperty label="Open for">{formatMinutes(job.elapsedMinutes)}</MapProperty>
          <MapProperty label="SLA left">{formatMinutes(getSlaLeft(job))}</MapProperty>
          <MapProperty label="Sites affected">{job.siteIds.length}</MapProperty>
          <MapProperty label="Customers on those sites">{customers.toLocaleString("en-US")}</MapProperty>
          <MapProperty label="Skill">{job.skill}</MapProperty>
          <MapProperty label="Repair time">{formatMinutes(job.repairMinutes)}</MapProperty>
        </MapPropertyList>
        <div>
          <p className="text-body-sm text-fg-muted">Parts for the job</p>
          <ul className="text-body-sm">
            {job.parts.map(({ number, name, quantity }) => (
              <li key={number} className="flex justify-between gap-2 py-0.5">
                <span>
                  {name} <span className="font-mono text-2xs text-fg-muted">{number}</span>
                </span>
                <span className="tabular-nums">{quantity}</span>
              </li>
            ))}
          </ul>
        </div>
      </WorkspaceSection>
      <WorkspaceSection title="Technicians">
        <ObjectList>
          {matches.map(({ technician, driveMinutes, missingParts, hasSkill, isReady }) => (
            <ObjectRow
              key={technician.id}
              icon={<StatusDot intent={isReady ? "success" : "none"} />}
              title={technician.name}
              detail={
                technician.status !== "Available"
                  ? technician.status
                  : !hasSkill
                    ? "Wrong skill"
                    : missingParts.length > 0
                      ? `Short of ${missingParts.map(({ number }) => number).join(", ")}`
                      : "Skill and parts match"
              }
              trailing={formatMinutes(driveMinutes)}
              selected={technician.id === match?.technician.id}
              disabled={isAssigned}
              onClick={() => onSelectTechnician(technician.id)}
            />
          ))}
        </ObjectList>
        {isAssigned && match ? <WorkspaceNote>{match.technician.name} is on the way.</WorkspaceNote> : null}
        {!isAssigned && match ? (
          <ActionForm target="field service" submitLabel={`Assign ${match.technician.name}`} checks={getAssignChecks({ job, match })} onSubmit={() => onAssign(match)} />
        ) : null}
        {!match ? <WorkspaceNote>Pick a technician to see if they can take the job.</WorkspaceNote> : null}
      </WorkspaceSection>
      <WorkspaceSection title="Activity">
        <ActivityLog entries={entries} />
      </WorkspaceSection>
    </WorkspacePanel>
  );
}
