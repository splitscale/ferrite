'use client';

import { Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@splitscale/ferrite';

export function CardBasic() {
  return (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>ingest-orders</CardTitle>
        <CardDescription>Pipeline last ran 12 minutes ago.</CardDescription>
        <CardAction><Button size="sm">Run</Button></CardAction>
      </CardHeader>
      <CardContent>Processed 48,213 rows across 6 partitions.</CardContent>
      <CardFooter>Owner: data-platform</CardFooter>
    </Card>
  );
}
