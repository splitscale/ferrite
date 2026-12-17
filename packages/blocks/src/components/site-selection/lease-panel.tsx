import { Badge } from "@splitscale/ferrite";
import { MapProperty, MapPropertyList } from "@splitscale/ferrite-map";
import { ActionForm } from "@/components/shared/action-form";
import { ActivityLog } from "@/components/shared/activity-log";
import { BreakdownList } from "@/components/shared/breakdown-list";
import { NumberInput } from "@/components/shared/form-fields";
import { WorkspaceNote, WorkspacePanel, WorkspaceSection } from "@/components/shared/workspace";
import { formatMillions, getLeaseChecks } from "@/lib/helpers/site-selection";
import type { SiteForecast } from "@/lib/types/site-selection";
import type { ActivityEntry } from "@/lib/types/workspace";

const RENT_RANGE = { min: 10, max: 80 };
const THOUSAND = 1000;

export type LeasePanelProps = {
  forecast: SiteForecast;
  isApproved: boolean;
  entries: readonly ActivityEntry[];
  onRentChange: (rent: number) => void;
  onApprove: () => void;
};

export function LeasePanel({ forecast, isApproved, entries, onRentChange, onApprove }: LeasePanelProps) {
  const { candidate, sales, transferred, transfers } = forecast;
  return (
    <WorkspacePanel aria-label="Selection">
      <WorkspaceSection title={candidate.name} action={isApproved ? <Badge intent="primary" variant="outline">Sent</Badge> : null}>
        <MapPropertyList>
          <MapProperty label="Lease">{candidate.id}</MapProperty>
          <MapProperty label="Selling area" unit="sq ft">
            {candidate.areaSqFt.toLocaleString("en-US")}
          </MapProperty>
          <MapProperty label="Forecast sales" unit="a year">
            {formatMillions(sales)}
          </MapProperty>
          <MapProperty label="Taken from our stores" unit="a year">
            {formatMillions(transferred)}
          </MapProperty>
          <MapProperty label="Rent" unit="a year">
            {formatMillions(candidate.rentPerSqFt * candidate.areaSqFt)}
          </MapProperty>
          <MapProperty label="Fit-out">{formatMillions(candidate.fitOutCost)}</MapProperty>
          <MapProperty label="Term" unit="years">
            {candidate.leaseYears}
          </MapProperty>
        </MapPropertyList>
      </WorkspaceSection>
      <WorkspaceSection title="Sales lost by our stores">
        <BreakdownList rows={transfers.map(({ store, lost }) => ({ id: store.id, label: store.name, value: Math.round(lost / THOUSAND) }))} />
        <WorkspaceNote>Thousands of dollars a year, from a Huff model of size and distance.</WorkspaceNote>
      </WorkspaceSection>
      <WorkspaceSection title="Approve lease">
        <ActionForm
          target="lease management"
          submitLabel="Send for signature"
          checks={getLeaseChecks({ forecast, rentPerSqFt: candidate.rentPerSqFt, isApproved })}
          onSubmit={onApprove}
        >
          <NumberInput label="Rent, $ per sq ft a year" value={candidate.rentPerSqFt} {...RENT_RANGE} onValueChange={onRentChange} />
        </ActionForm>
      </WorkspaceSection>
      <WorkspaceSection title="Activity">
        <ActivityLog entries={entries} />
      </WorkspaceSection>
    </WorkspacePanel>
  );
}
