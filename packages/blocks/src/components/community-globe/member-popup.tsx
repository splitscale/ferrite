import { MapPopup } from "@splitscale/ferrite-map";
import { MemberAvatar } from "@/components/community-globe/member-avatar";
import type { Member } from "@/lib/types/community-globe";

export function MemberPopup({ member, onClose }: { member: Member; onClose: () => void }) {
  const { name, city, localTime, awake, longitude, latitude } = member;
  return (
    <MapPopup
      longitude={longitude}
      latitude={latitude}
      offset={20}
      closeButton
      closeOnClick={false}
      focusAfterOpen={false}
      locationOccludedOpacity={0}
      onClose={onClose}
    >
      <div className="flex items-center gap-2">
        <MemberAvatar member={member} />
        <div>
          <p className="font-medium">{name}</p>
          <p className="text-fg-muted">{city}</p>
        </div>
      </div>
      <p className="mt-2 text-fg-muted tabular-nums">
        {localTime} local time, {awake ? "awake" : "asleep"}
      </p>
    </MapPopup>
  );
}
