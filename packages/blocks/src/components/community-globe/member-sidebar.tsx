"use client";

import { useEffect, useRef } from "react";
import { Tabs, TabsList, TabsTrigger } from "@splitscale/ferrite";
import { MemberAvatar } from "@/components/community-globe/member-avatar";
import { MemberTime } from "@/components/community-globe/member-time";
import { MEMBERS } from "@/lib/constants/community-globe";
import type { Member, MemberFilter } from "@/lib/types/community-globe";

const AWAKE_COUNT = MEMBERS.filter(({ awake }) => awake).length;

export type MemberSidebarProps = {
  members: readonly Member[];
  filter: MemberFilter;
  onFilterChange: (filter: MemberFilter) => void;
  selectedId: string | null;
  onSelect: (member: Member) => void;
};

export function MemberSidebar({ members, filter, onFilterChange, selectedId, onSelect }: MemberSidebarProps) {
  const selectedRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <aside className="flex h-1/2 shrink-0 flex-col border-border bg-surface-raised max-md:border-t md:h-auto md:w-64 md:border-r">
      <div className="px-3 pt-3">
        <h2 className="text-body-lg font-medium">Community</h2>
        <p className="text-body-sm text-fg-muted tabular-nums">
          {MEMBERS.length} members, {AWAKE_COUNT} awake
        </p>
      </div>
      <Tabs value={filter} onValueChange={(value) => onFilterChange(value as MemberFilter)} className="mt-1">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="awake">Awake</TabsTrigger>
        </TabsList>
      </Tabs>
      <ul className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto p-2">
        {members.map((member) => (
          <li key={member.id} ref={member.id === selectedId ? selectedRef : undefined}>
            <button
              type="button"
              aria-pressed={member.id === selectedId}
              onClick={() => onSelect(member)}
              className="flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1 text-left outline-none hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-pressed:bg-surface-selected"
            >
              <MemberAvatar member={member} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-body font-medium">{member.name}</span>
                <span className="block truncate text-body-sm text-fg-muted">{member.city}</span>
              </span>
              <MemberTime member={member} />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
