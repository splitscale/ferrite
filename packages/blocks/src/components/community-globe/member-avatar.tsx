import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";
import { getInitials } from "@/lib/helpers/community-globe";
import type { Member } from "@/lib/types/community-globe";

export function MemberAvatar({ member, className, ...props }: ComponentProps<"span"> & { member: Member }) {
  return (
    <span
      data-slot="member-avatar"
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full text-2xs font-medium",
        member.awake ? "bg-primary text-on-intent" : "bg-fg-muted text-surface",
        className,
      )}
      {...props}
    >
      {getInitials(member.name)}
    </span>
  );
}
