import { Separator, Tabs, TabsContent, TabsList, TabsTrigger } from "@splitscale/ferrite";
import { BreakdownList } from "@/components/shared/breakdown-list";
import { Stat, StatList } from "@/components/shared/stat";
import { getFlagUrl } from "@/lib/helpers/realtime-visitors";
import type { VisitorCountry, VisitorSource } from "@/lib/types/realtime-visitors";

export type VisitorPanelProps = {
  eventCount: number;
  countries: readonly VisitorCountry[];
  sources: readonly VisitorSource[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
};

export function VisitorPanel({ eventCount, countries, sources, selectedCode, onSelect }: VisitorPanelProps) {
  return (
    <aside className="flex h-1/2 min-h-0 flex-col gap-3 border-border bg-surface-raised p-3 max-md:border-t md:h-auto md:w-80 md:border-l">
      <StatList>
        <Stat label="Events">{eventCount}</Stat>
        <Stat label="Countries">{countries.length}</Stat>
      </StatList>
      <Separator />
      <Tabs defaultValue="country" className="min-h-0 flex-1">
        <TabsList>
          <TabsTrigger value="country">Country</TabsTrigger>
          <TabsTrigger value="source">Source</TabsTrigger>
        </TabsList>
        <TabsContent value="country" className="min-h-0 overflow-y-auto">
          <BreakdownList
            rows={countries.map(({ code, name, visitors }) => ({
              id: code,
              label: name,
              value: visitors,
              image: getFlagUrl({ code, shape: "4x3" }),
            }))}
            selectedId={selectedCode}
            onSelect={onSelect}
          />
        </TabsContent>
        <TabsContent value="source" className="min-h-0 overflow-y-auto">
          <BreakdownList rows={sources.map(({ name, visitors }) => ({ label: name, value: visitors }))} />
        </TabsContent>
      </Tabs>
      <p className="text-body-sm text-fg-muted">Active in the last 5 minutes. Pick a country to find it.</p>
    </aside>
  );
}
