"use client";

import { useState } from "react";
import { MapProperty, MapPropertyList } from "@splitscale/ferrite-map";
import { ActionForm } from "@/components/shared/action-form";
import { ActivityLog } from "@/components/shared/activity-log";
import { NumberInput } from "@/components/shared/form-fields";
import { SearchAround } from "@/components/shared/search-around";
import { WorkspaceNote, WorkspacePanel, WorkspaceSection } from "@/components/shared/workspace";
import { CREWS_AVAILABLE, HOURS_PER_SPAN } from "@/lib/constants/grid-storm-response";
import { formatClock, getDispatchChecks, getStandDownHour, isUrgent, planCrews } from "@/lib/helpers/grid-storm-response";
import type { AssessedFeeder, GridLink } from "@/lib/types/grid-storm-response";
import type { ActivityEntry } from "@/lib/types/workspace";

const FIRST_CREWS = 2;
const CREWS_REQUESTABLE = 12;

export type DispatchPanelProps = {
  selected: readonly AssessedFeeder[];
  hour: number;
  links: ReadonlySet<GridLink>;
  entries: readonly ActivityEntry[];
  onToggleLink: (link: GridLink) => void;
  onDispatch: (order: { spanIds: string[]; crews: number }) => void;
};

export function DispatchPanel({ selected, hour, links, entries, onToggleLink, onDispatch }: DispatchPanelProps) {
  const [crews, setCrews] = useState(FIRST_CREWS);
  const openSpans = selected.flatMap((feeder) => feeder.openSpans);
  const urgentSpans = openSpans.filter(isUrgent);
  const facilities = selected.flatMap((feeder) => feeder.facilities);
  const standDownHour = getStandDownHour(selected);
  const { workHours, finishHour } = planCrews({ spanCount: urgentSpans.length, crews, startHour: hour });

  return (
    <WorkspacePanel aria-label="Selection">
      <WorkspaceSection title="Selection">
        {selected.length === 0 ? (
          <WorkspaceNote>Select circuits on the map or in the list, or draw an area over the storm path.</WorkspaceNote>
        ) : (
          <>
            <p>{selected.map(({ id }) => id).join(", ")}</p>
            <MapPropertyList>
              <MapProperty label="Open spans">{openSpans.length}</MapProperty>
              <MapProperty label="Under 1.2 m clearance">{urgentSpans.length}</MapProperty>
              <MapProperty label="Crews stand down">{standDownHour === null ? "Not expected" : formatClock(standDownHour)}</MapProperty>
              {facilities.map(({ name, kind }) => (
                <MapProperty key={name} label={kind}>
                  {name}
                </MapProperty>
              ))}
            </MapPropertyList>
            <SearchAround<GridLink>
              active={links}
              onToggle={onToggleLink}
              links={[
                { id: "spans", label: "Vegetation spans", count: selected.reduce((total, { spans }) => total + spans.length, 0) },
                { id: "facilities", label: "Critical customers", count: facilities.length },
              ]}
            />
          </>
        )}
      </WorkspaceSection>
      {selected.length > 0 ? (
        <WorkspaceSection title="Dispatch tree crews">
          <ActionForm
            target="work management"
            submitLabel="Create work orders"
            checks={getDispatchChecks({ spanCount: urgentSpans.length, crews, finishHour, standDownHour })}
            onSubmit={() => onDispatch({ spanIds: urgentSpans.map(({ id }) => id), crews })}
          >
            <NumberInput label="Crews" value={crews} min={1} max={CREWS_REQUESTABLE} onValueChange={setCrews} />
            {urgentSpans.length > 0 ? (
              <WorkspaceNote>
                Leaves {formatClock(hour)}. Travel and trimming take {workHours} hours, at {HOURS_PER_SPAN} hours a span. {CREWS_AVAILABLE} crews are on
                call.
              </WorkspaceNote>
            ) : null}
          </ActionForm>
        </WorkspaceSection>
      ) : null}
      <WorkspaceSection title="Activity">
        <ActivityLog entries={entries} />
      </WorkspaceSection>
    </WorkspacePanel>
  );
}
