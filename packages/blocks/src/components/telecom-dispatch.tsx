"use client";

import { RadioTower } from "lucide-react";
import { useMemo, useState } from "react";
import { MapLegend, MapLegendItem } from "@splitscale/ferrite-map";
import { LayerPanel } from "@/components/shared/layer-panel";
import { ObjectList } from "@/components/shared/object-list";
import { ObjectRow } from "@/components/shared/object-row";
import { Stat } from "@/components/shared/stat";
import { StatusDot } from "@/components/shared/status-dot";
import { Workspace, WorkspaceBody, WorkspaceFigures, WorkspaceHeader, WorkspaceSection } from "@/components/shared/workspace";
import { AssignPanel } from "@/components/telecom-dispatch/assign-panel";
import { OutageMap } from "@/components/telecom-dispatch/outage-map";
import { useActivityLog } from "@/hooks/use-activity-log";
import { useToggleSet } from "@/hooks/use-toggle-set";
import { CELL_SITES, DISPATCH_JOBS, FIBER_STRANDS, ISOCHRONE_BANDS, SEVERITY_INTENT, SITE_STATUS_META, TECHNICIANS } from "@/lib/constants/telecom-dispatch";
import { formatMinutes, getSiteStatus, getSlaLeft, matchTechnicians } from "@/lib/helpers/telecom-dispatch";
import type { TechnicianMatch, TelecomLayer } from "@/lib/types/telecom-dispatch";

export function TelecomDispatch() {
  const layers = useToggleSet<TelecomLayer>(["sites", "fiber", "technicians", "isochrones"]);
  const log = useActivityLog({ prefix: "FSM", firstNumber: 20_418 });
  const [assignments, setAssignments] = useState<Readonly<Record<string, string>>>({});
  const [jobId, setJobId] = useState(DISPATCH_JOBS[0]?.id);
  const [technicianId, setTechnicianId] = useState<string | null>(null);
  const technicians = useMemo(
    () => TECHNICIANS.map((technician) => (Object.values(assignments).includes(technician.id) ? { ...technician, status: "En route" as const } : technician)),
    [assignments],
  );
  const job = DISPATCH_JOBS.find(({ id }) => id === jobId) ?? DISPATCH_JOBS[0];
  const matches = useMemo(() => (job ? matchTechnicians({ job, technicians }) : []), [job, technicians]);
  const assignedId = job ? assignments[job.id] : undefined;
  const match = matches.find(({ technician }) => technician.id === (assignedId ?? technicianId));
  const sites = CELL_SITES.map((site) => ({ ...site, status: getSiteStatus(site) }));
  const down = sites.filter(({ status }) => status === "Down");

  const selectJob = (id: string) => {
    setJobId(id);
    setTechnicianId(null);
  };
  const assign = ({ technician, driveMinutes }: TechnicianMatch) => {
    if (!job) return;
    setAssignments((current) => ({ ...current, [job.id]: technician.id }));
    log.record({ title: `${technician.name} to ${job.id}, ${formatMinutes(driveMinutes)} away`, target: "field service" });
  };

  return (
    <Workspace>
      <WorkspaceHeader icon={<RadioTower />} title="Telecom dispatch" description="Who can reach this fault soonest with the right skill and parts?">
        <WorkspaceFigures>
          <Stat label="Sites down">
            {down.length}
            <span className="font-normal text-fg-muted">/{sites.length}</span>
          </Stat>
          <Stat label="Customers without service">{down.reduce((total, { customers }) => total + customers, 0).toLocaleString("en-US")}</Stat>
          <Stat label="Open jobs">{DISPATCH_JOBS.length - Object.keys(assignments).length}</Stat>
          <Stat label="Technicians free">{technicians.filter(({ status }) => status === "Available").length}</Stat>
        </WorkspaceFigures>
      </WorkspaceHeader>
      <WorkspaceBody>
        <LayerPanel<TelecomLayer>
          visible={layers.values}
          onToggle={layers.toggle}
          layers={[
            {
              id: "sites",
              label: "Cell sites",
              count: sites.length,
              legend: (
                <MapLegend>
                  {Object.entries(SITE_STATUS_META).map(([status, { intent }]) => (
                    <MapLegendItem key={status} intent={intent}>
                      {status}
                    </MapLegendItem>
                  ))}
                </MapLegend>
              ),
            },
            {
              id: "fiber",
              label: `Backhaul, ${FIBER_STRANDS} fiber`,
              legend: (
                <MapLegend>
                  <MapLegendItem intent="success" shape="line">
                    Lit
                  </MapLegendItem>
                  <MapLegendItem intent="danger" shape="line">
                    Past the cut
                  </MapLegendItem>
                </MapLegend>
              ),
            },
            { id: "technicians", label: "Technicians", count: technicians.length },
            {
              id: "isochrones",
              label: "Drive time, by street grid",
              legend: (
                <MapLegend>
                  {ISOCHRONE_BANDS.map(({ minutes, label, intent }) => (
                    <MapLegendItem key={minutes} intent={intent}>
                      {label}
                    </MapLegendItem>
                  ))}
                </MapLegend>
              ),
            },
          ]}
        >
          <WorkspaceSection title="Alarms">
            <ObjectList>
            {DISPATCH_JOBS.map((item) => (
              <ObjectRow
                key={item.id}
                icon={<StatusDot intent={assignments[item.id] ? "success" : SEVERITY_INTENT[item.severity]} />}
                title={item.title}
                detail={assignments[item.id] ? "Technician en route" : `${item.severity}, ${formatMinutes(getSlaLeft(item))} left`}
                trailing={item.priority}
                selected={item.id === job?.id}
                onClick={() => selectJob(item.id)}
              />
            ))}
            </ObjectList>
          </WorkspaceSection>
        </LayerPanel>
        {job ? (
          <>
            <OutageMap job={job} sites={sites} matches={matches} match={match} layers={layers.values} onSelectJob={selectJob} onSelectTechnician={setTechnicianId} />
            <AssignPanel
              job={job}
              matches={matches}
              match={match}
              isAssigned={assignedId !== undefined}
              entries={log.entries}
              onSelectTechnician={setTechnicianId}
              onAssign={assign}
            />
          </>
        ) : null}
      </WorkspaceBody>
    </Workspace>
  );
}
