import type { Metadata } from 'next';
import Link from 'next/link';
import { FleetOps } from '@/demos/fleet-ops';

export const metadata: Metadata = {
  title: 'Fleet operations',
  description: 'A 500,000 drone fleet streamed to a canvas grid, with live metrics.',
};

export default function FleetShowcasePage() {
  return (
    <main className="flex h-dvh flex-col bg-surface">
      <Link href="/docs/components/data-grid" className="px-2 pt-1 text-2xs text-fg-muted hover:text-fg">
        Back to the data grid docs
      </Link>
      <div className="min-h-0 flex-1">
        <FleetOps layout="workspace" />
      </div>
    </main>
  );
}
