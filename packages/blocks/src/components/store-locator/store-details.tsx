import { Clock, MapPin, Phone } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@splitscale/ferrite";
import { StatusDot } from "@/components/shared/status-dot";
import type { Store } from "@/lib/types/store-locator";

export function StoreStatus({ openNow, className, ...props }: ComponentProps<"span"> & Pick<Store, "openNow">) {
  return (
    <span className={cn("flex items-center gap-1.5 text-body-sm", !openNow && "text-fg-muted", className)} {...props}>
      <StatusDot intent={openNow ? "success" : "none"} />
      {openNow ? "Open" : "Closed"}
    </span>
  );
}

export function StoreDetails({ store: { address, neighborhood, hours, phone } }: { store: Store }) {
  const rows = [
    { Icon: MapPin, text: `${address}, ${neighborhood}` },
    { Icon: Clock, text: hours },
    { Icon: Phone, text: phone },
  ];
  return (
    <span className="flex flex-col gap-1 text-body-sm font-normal text-fg-muted tabular-nums">
      {rows.map(({ Icon, text }) => (
        <span key={text} className="flex items-center gap-1.5">
          <Icon className="size-3.5! shrink-0" />
          {text}
        </span>
      ))}
    </span>
  );
}
