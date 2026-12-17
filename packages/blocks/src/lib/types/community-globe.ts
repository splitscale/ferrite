import type { MapPosition } from "@splitscale/ferrite-map";

export type Member = MapPosition & {
  id: string;
  name: string;
  city: string;
  localTime: string;
  awake: boolean;
};

export type MemberGroup = MapPosition & { lead: Member; members: Member[] };

export type MemberFilter = "all" | "awake";
