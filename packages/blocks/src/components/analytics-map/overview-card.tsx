import { TrendingUp } from "lucide-react";
import type { ComponentProps } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Separator } from "@splitscale/ferrite";
import { DeviceDonut } from "@/components/analytics-map/device-donut";
import { Sparkline } from "@/components/analytics-map/sparkline";
import { StatusDot } from "@/components/shared/status-dot";
import { ANALYTICS_GROWTH, ANALYTICS_TOTAL, DEVICE_SHARES, USERS_PER_DAY } from "@/lib/constants/analytics-map";

export function OverviewCard(props: ComponentProps<typeof Card>) {
  return (
    <Card {...props}>
      <CardHeader>
        <CardDescription>Users in the last 30 days</CardDescription>
        <CardTitle className="text-heading font-semibold tabular-nums">{ANALYTICS_TOTAL}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Sparkline values={USERS_PER_DAY} label="Users per day" />
        <p className="flex items-center gap-1.5 text-body-sm">
          <TrendingUp className="size-3.5 text-success-text" />
          <span className="font-medium">{ANALYTICS_GROWTH}</span>
          <span className="text-fg-muted">vs previous 30 days</span>
        </p>
        <Separator />
        <p className="text-body-sm text-fg-muted">Devices</p>
        <DeviceDonut shares={DEVICE_SHARES} />
        <ul className="flex flex-col gap-1 text-body-sm">
          {DEVICE_SHARES.map(({ name, percent, intent }) => (
            <li key={name} className="flex items-center gap-2">
              <StatusDot intent={intent} />
              <span className="flex-1">{name}</span>
              <span className="font-medium tabular-nums">{percent}%</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
