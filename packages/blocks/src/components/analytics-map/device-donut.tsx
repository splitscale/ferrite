import { cva } from "class-variance-authority";
import type { DeviceShare } from "@/lib/types/analytics-map";

const FULL_PERCENT = 100;

const sliceVariants = cva("fill-none stroke-[10]", {
  variants: {
    intent: {
      none: "stroke-fg-muted",
      primary: "stroke-primary",
      success: "stroke-success",
      warning: "stroke-warning",
      danger: "stroke-danger",
    },
  },
});

export function DeviceDonut({ shares }: { shares: readonly DeviceShare[] }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="mx-auto size-28 -rotate-90">
      {shares.map(({ name, percent, intent }, index) => (
        <circle
          key={name}
          cx={32}
          cy={32}
          r={24}
          pathLength={FULL_PERCENT}
          strokeDasharray={`${percent} ${FULL_PERCENT - percent}`}
          strokeDashoffset={-shares.slice(0, index).reduce((total, share) => total + share.percent, 0)}
          className={sliceVariants({ intent })}
        />
      ))}
    </svg>
  );
}
