import { Separator, SidebarTrigger } from "@splitscale/ferrite";
import { MarkerDot } from "@splitscale/ferrite-map";
import { DELAYED_COLOR, ROUTE_MODES, ROUTE_STATUSES } from "@/lib/constants/logistics-network";

const LEGEND_LINES = [ROUTE_MODES.air, ROUTE_MODES.ground, { label: ROUTE_STATUSES.delayed.label, color: DELAYED_COLOR }];

export function NetworkLegend() {
  return (
    <div className="absolute top-2 left-2 z-10 flex h-[var(--frte-control-height-lg)] items-center gap-3 rounded-sm border border-border-strong bg-surface-raised pr-3 pl-1 text-body-sm text-fg">
      <SidebarTrigger />
      <Separator orientation="vertical" />
      {LEGEND_LINES.map(({ label, color }) => (
        <span key={label} className="flex items-center gap-1.5">
          <span className="h-1 w-4" style={{ backgroundColor: color }} />
          {label}
        </span>
      ))}
      <Separator orientation="vertical" />
      <span className="flex items-center gap-1">
        <MarkerDot intent="none" />
        Hub
      </span>
    </div>
  );
}
