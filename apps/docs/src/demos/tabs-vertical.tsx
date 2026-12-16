'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@splitscale/ferrite';

export function TabsVertical() {
  return (
    <Tabs defaultValue="general" orientation="vertical" className="w-96 flex-row">
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="access">Access</TabsTrigger>
        <TabsTrigger value="retention">Retention</TabsTrigger>
      </TabsList>
      <TabsContent value="general">Dataset name and owner.</TabsContent>
      <TabsContent value="access">Analysts with read access: 14.</TabsContent>
      <TabsContent value="retention">Snapshots kept for 30 days.</TabsContent>
    </Tabs>
  );
}
