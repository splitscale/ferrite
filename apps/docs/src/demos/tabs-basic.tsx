'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@splitscale/ferrite';

export function TabsBasic() {
  return (
    <Tabs defaultValue="runs" className="w-96">
      <TabsList>
        <TabsTrigger value="runs">Runs</TabsTrigger>
        <TabsTrigger value="logs">Logs</TabsTrigger>
        <TabsTrigger value="metrics">Metrics</TabsTrigger>
      </TabsList>
      <TabsContent value="runs">48 runs in the last 24 hours.</TabsContent>
      <TabsContent value="logs">Streaming logs from ingest-orders.</TabsContent>
      <TabsContent value="metrics">p95 latency is 182 ms.</TabsContent>
    </Tabs>
  );
}
