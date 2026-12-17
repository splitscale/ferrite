import { Card, CardContent, CardHeader, CardTitle } from "@splitscale/ferrite";
import { BreakdownList } from "@/components/shared/breakdown-list";
import type { BreakdownRow } from "@/lib/types/breakdown";

export type BreakdownCardProps = { title: string; label: string; rows: readonly BreakdownRow[] };

export function BreakdownCard({ title, label, rows }: BreakdownCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between px-2 pb-1 text-2xs text-fg-muted">
          <span>{label}</span>
          <span>Visitors</span>
        </div>
        <BreakdownList rows={rows} />
      </CardContent>
    </Card>
  );
}
