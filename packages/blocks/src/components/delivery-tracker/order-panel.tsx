import { Clock3, UserRound, Utensils } from "lucide-react";
import {
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  Progress,
  Separator,
} from "@splitscale/ferrite";
import { Stat, StatList } from "@/components/shared/stat";
import { DELIVERY_MEALS, DELIVERY_PROGRESS, DELIVERY_TOTAL } from "@/lib/constants/delivery-tracker";

export type OrderPanelProps = { remainingTime: string; remainingDistance: string };

export function OrderPanel({ remainingTime, remainingDistance }: OrderPanelProps) {
  return (
    <aside className="flex shrink-0 flex-col gap-3 overflow-y-auto border-border bg-surface-raised p-3 max-md:h-1/2 max-md:border-t md:w-80 md:border-r">
      <div>
        <h2 className="text-title font-semibold">Track delivery</h2>
        <p className="text-body-sm text-fg-muted">Mon, Feb 10, 2 to 3 PM</p>
      </div>
      <Progress value={DELIVERY_PROGRESS * 100} stripes={false} aria-label="Delivery progress" />
      <StatList>
        <Stat label="Picked up">1:48 PM</Stat>
        <Stat label="Remaining">
          {remainingTime} <span className="text-body-sm font-normal text-fg-muted">{remainingDistance}</span>
        </Stat>
      </StatList>
      <Separator />
      <h3 className="text-body font-medium">Order items ({DELIVERY_MEALS.length})</h3>
      <ItemGroup className="gap-2">
        {DELIVERY_MEALS.map(({ name, price, quantity }) => (
          <Item key={name} role="listitem" className="p-0">
            <ItemMedia variant="icon">
              <Utensils />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>{price}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Badge>x{quantity}</Badge>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
      <Separator />
      <p className="flex justify-between text-body">
        <span className="text-fg-muted">Total</span>
        <span className="font-medium tabular-nums">{DELIVERY_TOTAL}</span>
      </p>
      <div className="flex gap-2">
        <Button intent="primary">
          <Clock3 />
          View timeline
        </Button>
        <Button>
          <UserRound />
          Contact courier
        </Button>
      </div>
    </aside>
  );
}
