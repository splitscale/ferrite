'use client';

import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@splitscale/ferrite';

const ROWS = [
  { host: 'wh-prod-01', region: 'us-east', status: 'online', intent: 'success' },
  { host: 'wh-prod-02', region: 'eu-west', status: 'degraded', intent: 'warning' },
  { host: 'wh-stage-01', region: 'us-west', status: 'offline', intent: 'danger' },
] as const;

export function TableBasic() {
  return (
    <Table className="w-[32rem]">
      <TableHeader>
        <TableRow>
          <TableHead>Host</TableHead>
          <TableHead>Region</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.host}>
            <TableCell>{row.host}</TableCell>
            <TableCell>{row.region}</TableCell>
            <TableCell><Badge intent={row.intent}>{row.status}</Badge></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
