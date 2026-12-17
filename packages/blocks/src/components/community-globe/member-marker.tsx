"use client";

import { MapMarker, MarkerContent, MarkerTooltip, useMap } from "@splitscale/ferrite-map";
import { MemberAvatar } from "@/components/community-globe/member-avatar";
import { MemberTime } from "@/components/community-globe/member-time";
import { COMMUNITY_VIEW } from "@/lib/constants/community-globe";
import type { Member, MemberGroup } from "@/lib/types/community-globe";

const GROUP_ZOOM_STEP = 2;

export function MemberMarker({ group, onSelect }: { group: MemberGroup; onSelect: (member: Member) => void }) {
  const { map } = useMap();
  const { lead, members, longitude, latitude } = group;

  const handleClick = () => {
    if (!map || members.length === 1 || map.getZoom() >= COMMUNITY_VIEW.maxZoom) return onSelect(lead);
    map.flyTo({
      center: [longitude, latitude],
      zoom: Math.min(map.getZoom() + GROUP_ZOOM_STEP, COMMUNITY_VIEW.maxZoom),
    });
  };

  return (
    <MapMarker longitude={longitude} latitude={latitude} opacityWhenCovered="0" onClick={handleClick}>
      <MarkerContent>
        <MemberAvatar member={lead} className="size-8 border-2 border-surface-raised" />
        {members.length > 1 ? (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-border-strong bg-surface-raised px-1 text-2xs font-medium text-fg tabular-nums">
            {members.length}
          </span>
        ) : null}
      </MarkerContent>
      <MarkerTooltip offset={22} className="min-w-40">
        <ul className="flex flex-col gap-1">
          {members.map((member) => (
            <li key={member.id} className="flex items-center justify-between gap-3">
              <span>
                <span className="block font-medium">{member.name}</span>
                <span className="block text-fg-muted">{member.city}</span>
              </span>
              <MemberTime member={member} />
            </li>
          ))}
        </ul>
      </MarkerTooltip>
    </MapMarker>
  );
}
