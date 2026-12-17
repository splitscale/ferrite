import { Moon } from "lucide-react";
import type { Member } from "@/lib/types/community-globe";

export function MemberTime({ member: { awake, localTime } }: { member: Member }) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-body-sm text-fg-muted tabular-nums">
      {awake ? null : <Moon role="img" aria-label="Asleep" className="size-3" />}
      {localTime}
    </span>
  );
}
