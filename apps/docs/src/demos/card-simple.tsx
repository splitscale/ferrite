'use client';

import { Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@splitscale/ferrite';

export function CardSimple() {
  return (
    <Card className="w-80">
      <CardHeader>
        <CardTitle>Dataset quota</CardTitle>
        <CardDescription>412 GB of 500 GB used.</CardDescription>
      </CardHeader>
      <CardContent>Nightly snapshots are retained for 30 days.</CardContent>
    </Card>
  );
}
