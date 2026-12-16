'use client';

import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@splitscale/ferrite';

const ROWS = [
  { pipeline: 'ingest-orders', rows: 48213, p95: 182, errors: 3 },
  { pipeline: 'enrich-users', rows: 31870, p95: 241, errors: 12 },
  { pipeline: 'export-reports', rows: 21350, p95: 97, errors: 5 },
] as const;

export function TableNumeric() {
  return (
    <Table className="w-[32rem]">
      <TableCaption>Pipeline throughput, last 24 hours</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Pipeline</TableHead>
          <TableHead className="text-right">Rows</TableHead>
          <TableHead className="text-right">p95 (ms)</TableHead>
          <TableHead className="text-right">Errors</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.pipeline}>
            <TableCell>{row.pipeline}</TableCell>
            <TableCell className="text-right tabular-nums">{row.rows.toLocaleString('en-US')}</TableCell>
            <TableCell className="text-right tabular-nums">{row.p95}</TableCell>
            <TableCell className="text-right tabular-nums">{row.errors}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell className="text-right tabular-nums">101,433</TableCell>
          <TableCell className="text-right tabular-nums">-</TableCell>
          <TableCell className="text-right tabular-nums">20</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
