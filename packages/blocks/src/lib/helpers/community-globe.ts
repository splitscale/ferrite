import { MARKER_SPACING_PX } from "@/lib/constants/community-globe";
import { WORLD_SIZE_PX } from "@/lib/constants/world";
import type { Member, MemberGroup } from "@/lib/types/community-globe";

const FULL_CIRCLE_DEGREES = 360;
const RADIANS_PER_DEGREE = Math.PI / 180;

export function groupMembers({ members, zoom }: { members: readonly Member[]; zoom: number }): MemberGroup[] {
  const spacing = (MARKER_SPACING_PX / (WORLD_SIZE_PX * 2 ** zoom)) * FULL_CIRCLE_DEGREES;
  return members.reduce<MemberGroup[]>((groups, member) => {
    const group = groups.find(({ longitude, latitude }) => {
      const dx = (member.longitude - longitude) * Math.cos(latitude * RADIANS_PER_DEGREE);
      return Math.hypot(dx, member.latitude - latitude) < spacing;
    });
    if (!group) {
      groups.push({ longitude: member.longitude, latitude: member.latitude, lead: member, members: [member] });
      return groups;
    }
    const count = group.members.push(member);
    group.longitude += (member.longitude - group.longitude) / count;
    group.latitude += (member.latitude - group.latitude) / count;
    return groups;
  }, []);
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("");
}
