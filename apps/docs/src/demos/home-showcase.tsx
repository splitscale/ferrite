'use client';

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ToggleGroup,
  ToggleGroupItem,
} from '@splitscale/ferrite';
import { Search } from 'lucide-react';

const JOBS = [
  { name: 'ingest-orders', owner: 'm.okafor', rows: '1,204,118', status: 'Running', intent: 'primary' },
  { name: 'dedupe-customers', owner: 'j.lindqvist', rows: '482,330', status: 'Passed', intent: 'success' },
  { name: 'enrich-geo', owner: 'a.rahman', rows: '97,512', status: 'Queued', intent: 'none' },
  { name: 'rollup-daily', owner: 'm.okafor', rows: '12,046', status: 'Stale', intent: 'warning' },
  { name: 'export-ledger', owner: 't.nakamura', rows: '0', status: 'Failed', intent: 'danger' },
] as const;

export function HomeShowcase() {
  return (
    <Card className="w-full">
      <CardContent className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <InputGroup className="w-56">
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput placeholder="Search jobs" />
          </InputGroup>
          <ToggleGroup variant="outline" defaultValue={['all']}>
            <ToggleGroupItem value="all">All</ToggleGroupItem>
            <ToggleGroupItem value="mine">Mine</ToggleGroupItem>
            <ToggleGroupItem value="failed">Failed</ToggleGroupItem>
          </ToggleGroup>
          <Button intent="primary" className="ml-auto">
            New job
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Job</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Rows</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {JOBS.map((job) => (
              <TableRow key={job.name}>
                <TableCell className="font-mono">{job.name}</TableCell>
                <TableCell>{job.owner}</TableCell>
                <TableCell>{job.rows}</TableCell>
                <TableCell>
                  <Badge variant="outline" intent={job.intent}>
                    {job.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <Alert intent="danger">
          <AlertTitle>export-ledger failed</AlertTitle>
          <AlertDescription>Target warehouse rejected the batch at row 48,213.</AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
